import { useCallback, useEffect, useRef, useState } from 'react'
import { useChatStore } from '@/sidepanel/stores/chatStore'
import { VAPI_ASSISTANT_ID } from '@/config'

/**
 * Lightweight client-side hook to orchestrate a Vapi accessibility voice session.
 *
 * Notes:
 * - If window.Vapi (web sdk) is not available, the hook gracefully no-ops while
 *   still providing UI state controls. Wiring to the background/MCP can be added
 *   by replacing the TODO blocks.
 * - This hook only focuses on UI/display integration and message plumbing.
 */
export function useVapiVoiceAgent() {
  const { addMessage } = useChatStore()
  const [active, setActive] = useState(false)
  const [muted, setMuted] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState<string | undefined>()
  const sessionRef = useRef<any>(null)
  const lastUserMsgIdRef = useRef<string | null>(null)
  const lastAssistantMsgIdRef = useRef<string | null>(null)
  const startTimeoutRef = useRef<number | null>(null)

  // Utility to upsert transcript as chat messages
  const appendUserTranscript = useCallback((text: string) => {
    const msgId = `voice_user_${Date.now()}`
    lastUserMsgIdRef.current = msgId
    addMessage({
      msgId,
      role: 'user',
      content: text,
      metadata: { voice: 'user' }
    })
  }, [addMessage])

  const appendAssistantTranscript = useCallback((text: string) => {
    const msgId = `voice_assistant_${Date.now()}`
    lastAssistantMsgIdRef.current = msgId
    addMessage({
      msgId,
      role: 'assistant',
      content: text,
      metadata: { voice: 'assistant' }
    })
  }, [addMessage])

  const appendAgentAction = useCallback((action: string) => {
    // Represent actions as thinking/tool messages to appear inline collapsible
    addMessage({
      msgId: `voice_action_${Date.now()}`,
      role: 'thinking',
      content: action,
      metadata: { toolName: 'voice_action' }
    })
  }, [addMessage])

  // Helper to get global Vapi instance if initialized (see sidepanel/index.tsx)
  const getVapi = () => (window as any).Vapi

  useEffect(() => {
    const vapi = getVapi()
    if (!vapi) return

    const onCallStart = () => {
      setActive(true)
      setConnecting(false)
      if (startTimeoutRef.current) {
        clearTimeout(startTimeoutRef.current)
        startTimeoutRef.current = null
      }
    }
    const onCallEnd = () => {
      setActive(false)
      setMuted(false)
      setConnecting(false)
    }
    const onMessage = (message: any) => {
      // Vapi message event - function calls and transcripts
      try {
        const type = message?.type || message?.event
        if (type === 'transcript') {
          const role = message?.role || message?.message?.role
          const text = message?.transcript || message?.text || message?.message?.content || ''
          if (!text) return
          if (role === 'user') appendUserTranscript(text)
          else appendAssistantTranscript(text)
        } else if (type === 'function-call' || type === 'tool-call' || type === 'action') {
          const name = message?.name || message?.tool || message?.function || 'agent_action'
          const args = message?.args || message?.parameters || {}
          appendAgentAction(`${name} ${JSON.stringify(args)}`)
        }
      } catch {
        // ignore
      }
    }
    const onError = (e: any) => setError(e?.message || 'Voice agent error')

    try {
      vapi.on?.('call-start', onCallStart)
      vapi.on?.('call-started', onCallStart)
      vapi.on?.('call-begin', onCallStart)
      vapi.on?.('call-begun', onCallStart)
      vapi.on?.('call-end', onCallEnd)
      vapi.on?.('call-ended', onCallEnd)
      vapi.on?.('message', onMessage)
      vapi.on?.('error', onError)
    } catch {
    }

    return () => {
      try {
        vapi.off?.('call-start', onCallStart)
        vapi.off?.('call-started', onCallStart)
        vapi.off?.('call-begin', onCallStart)
        vapi.off?.('call-begun', onCallStart)
        vapi.off?.('call-end', onCallEnd)
        vapi.off?.('call-ended', onCallEnd)
        vapi.off?.('message', onMessage)
        vapi.off?.('error', onError)
      } catch {}
    }
  }, [appendUserTranscript, appendAssistantTranscript, appendAgentAction, active])

  const start = useCallback(async () => {
    setError(undefined)
    setConnecting(true)
    try {
      const vapi = getVapi()
      if (!vapi) throw new Error('Voice not configured: Vapi SDK is not initialized')
      const assistantId = VAPI_ASSISTANT_ID || 'd55207b7-26b4-44e1-9b44-331c0bafd120'
      await vapi.start?.(assistantId)
      if (startTimeoutRef.current) {
        clearTimeout(startTimeoutRef.current)
      }
      startTimeoutRef.current = window.setTimeout(() => {
        setActive(true)
        setConnecting(false)
        startTimeoutRef.current = null
      }, 2500)
    } catch (e: any) {
      setError(e?.message || 'Failed to start voice agent')
      setActive(false)
      setConnecting(false)
    }
  }, [])

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m
      try {
        const vapi = (window as any).Vapi
        vapi?.setMuted?.(next)
      } catch { /* noop */ }
      return next
    })
  }, [])

  const end = useCallback(async () => {
    try {
      const vapi = getVapi()
      await vapi?.stop?.()
    } catch { /* noop */ }
    if (startTimeoutRef.current) {
      clearTimeout(startTimeoutRef.current)
      startTimeoutRef.current = null
    }
    setActive(false)
    setMuted(false)
    setConnecting(false)
  }, [])

  return {
    state: { active, muted, connecting, error },
    start,
    toggleMute,
    end,
  }
}
