import React, { useState, useRef, useEffect, useMemo } from 'react'
import { Textarea } from '@/sidepanel/components/ui/textarea'
import { Button } from '@/sidepanel/components/ui/button'
import { LazyTabSelector } from './LazyTabSelector'
import { useTabsStore, BrowserTab } from '@/sidepanel/stores/tabsStore'
import { useChatStore } from '../stores/chatStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useKeyboardShortcuts, useAutoResize } from '../hooks/useKeyboardShortcuts'
import { useSidePanelPortMessaging } from '@/sidepanel/hooks'
import { MessageType } from '@/lib/types/messaging'
import { cn } from '@/sidepanel/lib/utils'
import { Loader, Mic, MicOff, PhoneOff } from 'lucide-react'
import { BrowserOSProvidersConfig, BrowserOSProvider } from '@/lib/llm/settings/browserOSTypes'
import { SlashCommandPalette } from './SlashCommandPalette'
import { useAgentsStore } from '@/newtab/stores/agentsStore'
import { VAPI_PUBLIC_KEY, VAPI_ASSISTANT_ID } from '@/config'


interface ChatInputProps {
  isConnected: boolean
  isProcessing: boolean
  onToggleSelectTabs: () => void
  showSelectTabsButton: boolean
}

/**
 * Chat input component with auto-resize, tab selection, and keyboard shortcuts
 */
export function ChatInput({ isConnected, isProcessing }: ChatInputProps) {
  const [input, setInput] = useState('')
  const [showTabSelector, setShowTabSelector] = useState(false)
  const [showSlashPalette, setShowSlashPalette] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const chatModeInitializedRef = useRef<boolean>(false)
  const [providerOk, setProviderOk] = useState<boolean>(true)
  const [historyIndex, setHistoryIndex] = useState<number>(-1)
  const [draftBeforeHistory, setDraftBeforeHistory] = useState<string>('')
  
  const { upsertMessage, setProcessing } = useChatStore()
  const messages = useChatStore(state => state.messages)
  const { chatMode } = useSettingsStore()
  const { sendMessage, addMessageListener, removeMessageListener, connected: portConnected } = useSidePanelPortMessaging()
  const { getContextTabs, toggleTabSelection, clearSelectedTabs, fetchOpenTabs } = useTabsStore()
  const { agents, loadAgents } = useAgentsStore()
  
  // Popup-based Vapi voice state
  const [voicePopup, setVoicePopup] = useState<Window | null>(null)
  const [voiceActive, setVoiceActive] = useState(false)
  const voicePopupCheckInterval = useRef<number | null>(null)
  
  // Load agents from Chrome storage on mount
  useEffect(() => {
    chrome.storage.local.get('agents', (result) => {
      if (result.agents && Array.isArray(result.agents)) {
        loadAgents(result.agents)
      } else {
        loadAgents([])
      }
    })
  }, [])  // Remove loadAgents dependency to avoid re-runs
  
  // Provider health: only consider UI connected if current default provider is usable
  useEffect(() => {
    const computeOk = (cfg: BrowserOSProvidersConfig) => {
      const def = cfg.providers.find(p => p.id === cfg.defaultProviderId)
      setProviderOk(isProviderUsable(def || null))
    }

    const handleWorkflow = (payload: any) => {
      // Only update when explicit providers config is present
      if (payload && payload.data && payload.data.providersConfig) {
        computeOk(payload.data.providersConfig as BrowserOSProvidersConfig)
      }
    }

    addMessageListener<any>(MessageType.WORKFLOW_STATUS, handleWorkflow)
    return () => removeMessageListener<any>(MessageType.WORKFLOW_STATUS, handleWorkflow)
  }, [addMessageListener, removeMessageListener])

  const isProviderUsable = (provider: BrowserOSProvider | null): boolean => {
    // If the provider exists in the list, treat it as usable regardless of field completeness
    return !!provider
  }

  const connectionOk = isConnected || portConnected
  const uiConnected = connectionOk && providerOk
  
  // Auto-resize textarea
  useAutoResize(textareaRef, input)

  const userHistory: string[] = useMemo(() => {
    return messages.filter(m => m.role === 'user').map(m => m.content)
  }, [messages])
  
  // Focus textarea on mount and when processing stops
  useEffect(() => {
    const timer = setTimeout(() => {
      if (textareaRef.current && !isProcessing) {
        textareaRef.current.focus()
      }
    }, 100)
    
    return () => clearTimeout(timer)
  }, [isProcessing])
  
  // Listen for example prompt clicks
  useEffect(() => {
    const handleSetInput = (e: CustomEvent) => {
      setInput(e.detail)
      textareaRef.current?.focus()
    }

    window.addEventListener('setInputValue', handleSetInput as EventListener)
    return () => {
      window.removeEventListener('setInputValue', handleSetInput as EventListener)
    }
  }, [])

  // Fetch tabs on mount to ensure currentTabId is set
  useEffect(() => {
    fetchOpenTabs(undefined, true)
  }, [fetchOpenTabs])

  // Auto-select current tab when entering chat mode
  useEffect(() => {
    if (chatMode && !chatModeInitializedRef.current) {
      chatModeInitializedRef.current = true
      fetchOpenTabs(undefined, true)

      const timer = setTimeout(() => {
        const state = useTabsStore.getState()
        // Only auto-select if current tab hasn't been explicitly removed
        if (state.currentTabId !== null && !state.selectedTabs.includes(state.currentTabId) && !state.isCurrentTabRemoved) {
          toggleTabSelection(state.currentTabId)
        }
      }, 150)

      return () => clearTimeout(timer)
    } else if (!chatMode) {
      chatModeInitializedRef.current = false
      // Clear selections when exiting chat mode
      clearSelectedTabs()
    }
  }, [chatMode, fetchOpenTabs, toggleTabSelection, clearSelectedTabs])

  // Auto-select new tab when user switches tabs in chat mode
  useEffect(() => {
    if (!chatMode) return

    const handleTabActivated = (activeInfo: chrome.tabs.TabActiveInfo) => {
      fetchOpenTabs(undefined, true)

      setTimeout(() => {
        const state = useTabsStore.getState()
        const newCurrentTabId = state.currentTabId
        const currentSelectedTabs = state.selectedTabs
        const isCurrentTabRemoved = state.isCurrentTabRemoved

        // Only auto-select if current tab hasn't been explicitly removed by user
        if (newCurrentTabId !== null && !currentSelectedTabs.includes(newCurrentTabId) && !isCurrentTabRemoved) {
          toggleTabSelection(newCurrentTabId)
        }
      }, 150)
    }

    chrome.tabs.onActivated.addListener(handleTabActivated)
    return () => chrome.tabs.onActivated.removeListener(handleTabActivated)
  }, [chatMode, fetchOpenTabs, toggleTabSelection])


  const submitTask = (query: string) => {
    if (!query.trim()) return

    // Add user message via upsert
    upsertMessage({
      msgId: `user_${Date.now()}`,
      role: 'user',
      content: query,
      ts: Date.now()
    })

    // Processing state will be handled by TypingIndicator component
    // No need to inject hardcoded "Thinking..." message

    // Get selected tab IDs from tabsStore
    const contextTabs = getContextTabs()

    // In chat mode, if no tabs are selected, explicitly send null to prevent using current page
    // In agent mode, undefined means "use current active tab"
    const tabIds = contextTabs.length > 0
      ? contextTabs.map(tab => tab.id)
      : (chatMode ? null : undefined)
    
    // Send to background
    setProcessing(true)
    sendMessage(MessageType.EXECUTE_QUERY, {
      query: query.trim(),
      tabIds,
      source: 'sidepanel',
      chatMode  // Include chat mode setting
    })

    // Clear input and selected tabs
    
    // Clear input and history
    setInput('')
    setHistoryIndex(-1)
    setDraftBeforeHistory('')

    // Only clear selected tabs in agent mode (not in chat mode)
    if (!chatMode) {
      clearSelectedTabs()
    }

    setShowTabSelector(false)
  }
  
  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    // Block submissions while processing
    if (isProcessing) return
    // Don't submit while slash palette is open
    if (showSlashPalette) return
    if (!input.trim()) return
    submitTask(input)
  }

  // Voice controls via popup
  const handleStartVoice = async () => {
    if (isProcessing || voiceActive || voicePopup) return
    
    try {
      // Build URL with config
      const vapiUrl = new URL(chrome.runtime.getURL('vapi-call.html'))
      vapiUrl.searchParams.set('publicKey', VAPI_PUBLIC_KEY)
      vapiUrl.searchParams.set('assistantId', VAPI_ASSISTANT_ID)
      
      // Open popup window
      const popup = window.open(
        vapiUrl.toString(),
        'VapiVoiceCall',
        'width=450,height=600,menubar=no,toolbar=no,location=no,status=no'
      )
      
      if (popup) {
        setVoicePopup(popup)
        setVoiceActive(true)
        
        // Poll to detect when popup is closed
        voicePopupCheckInterval.current = window.setInterval(() => {
          if (popup.closed) {
            handleVoicePopupClosed()
          }
        }, 500)
      }
    } catch (error) {
      console.error('Failed to open voice popup:', error)
    }
  }
  
  const handleVoicePopupClosed = () => {
    if (voicePopupCheckInterval.current) {
      clearInterval(voicePopupCheckInterval.current)
      voicePopupCheckInterval.current = null
    }
    setVoicePopup(null)
    setVoiceActive(false)
  }
  
  const handleEndVoice = () => {
    if (voicePopup && !voicePopup.closed) {
      voicePopup.close()
    }
    handleVoicePopupClosed()
  }
  
  // Listen for messages from popup
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'vapi-call-closed') {
        handleVoicePopupClosed()
      }
    }
    
    window.addEventListener('message', handleMessage)
    return () => {
      window.removeEventListener('message', handleMessage)
      if (voicePopupCheckInterval.current) {
        clearInterval(voicePopupCheckInterval.current)
      }
    }
  }, [])
  
  const handleCancel = () => {
    sendMessage(MessageType.CANCEL_TASK, {
      reason: 'User requested cancellation',
      source: 'sidepanel'
    })
    // Do not change local processing state here; wait for background WORKFLOW_STATUS
  }
  
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    setInput(newValue)
    // Toggle slash palette when user types '/'
    if (newValue === '/' || (newValue.startsWith('/') && newValue.length > 0)) {
      if (!showSlashPalette) {
        setShowSlashPalette(true)
      }
    } else if (showSlashPalette) {
      setShowSlashPalette(false)
    }
    // Only show selector when user just typed '@' starting a new token
    const lastChar: string = newValue.slice(-1)
    if (lastChar === '@' && !showTabSelector) {
      const beforeAt: string = newValue.slice(0, -1)
      if (beforeAt === '' || /\s$/.test(beforeAt)) {
        setShowTabSelector(true)
      }
      return
    }
    // Hide selector when input cleared
    if (newValue === '' && showTabSelector) {
      setShowTabSelector(false)
    }
  }

  const moveCaretToEnd = (): void => {
    const ta = textareaRef.current
    if (!ta) return
    const len: number = input.length
    ta.focus()
    ta.setSelectionRange(len, len)
  }

  // Handle ArrowUp/ArrowDown history navigation when caret is at boundaries
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>): void => {
    if (showTabSelector || showSlashPalette) return
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const ta = textareaRef.current
    if (!ta) return
    const atStart: boolean = ta.selectionStart === 0 && ta.selectionEnd === 0
    const atEnd: boolean = ta.selectionStart === input.length && ta.selectionEnd === input.length

    if (e.key === 'ArrowUp' && !e.shiftKey) {
      if (!atStart) return
      if (userHistory.length === 0) return
      e.preventDefault()
      if (historyIndex === -1) setDraftBeforeHistory(input)
      const nextIndex: number = historyIndex === -1 ? userHistory.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(nextIndex)
      setInput(userHistory[nextIndex] || '')
      requestAnimationFrame(moveCaretToEnd)
      return
    }

    if (e.key === 'ArrowDown' && !e.shiftKey) {
      if (!atEnd) return
      if (userHistory.length === 0) return
      if (historyIndex === -1) return
      e.preventDefault()
      const nextIndex: number = historyIndex + 1
      if (nextIndex >= userHistory.length) {
        setHistoryIndex(-1)
        setInput(draftBeforeHistory)
      } else {
        setHistoryIndex(nextIndex)
        setInput(userHistory[nextIndex] || '')
      }
      requestAnimationFrame(moveCaretToEnd)
    }
  }
  
  const handleTabSelectorClose = () => {
    setShowTabSelector(false)
    textareaRef.current?.focus()
  }

  const handleTabSelected = (_tabId: number) => {
    // Remove trailing '@' that triggered the selector
    setInput(prev => prev.replace(/@$/, ''))
  }

  const handleRemoveSelectedTab = (tabId: number): void => {
    toggleTabSelection(tabId)
  }

  const selectedContextTabs: BrowserTab[] = getContextTabs()
  
  // Keyboard shortcuts
  useKeyboardShortcuts(
    {
      onSubmit: handleSubmit,
      onCancel: isProcessing ? handleCancel : undefined,
      onTabSelectorClose: handleTabSelectorClose
    },
    {
      isProcessing,
      showTabSelector
    }
  )
  
  const getPlaceholder = () => {
    if (isProcessing) return 'Processing...'
    return 'Ask anything...'
  }

  
  return (
    <div className="relative bg-background border-t border-border/30 px-3 py-3 flex-shrink-0 z-20">
      {/* Input container */}
      <div className="relative">
        {/* Toggle Select Tabs Button */}
        {/* <div className="flex justify-center mb-2">
          <Button
            type="button"
            onClick={onToggleSelectTabs}
            size="sm"
            variant="ghost"
            className="h-6 px-3 rounded-lg bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-200 text-xs"
            aria-label={showSelectTabsButton ? 'Hide tab selector' : 'Show tab selector'}
          >
            <TabsIcon />
            {showSelectTabsButton ? 'Hide Tabs' : 'Show Tabs'}
          </Button>
        </div> */}
        
        {/* Selected tabs chips - enhanced sidebar design for chat mode */}
        {chatMode && selectedContextTabs.length > 0 && (
          <div className="mb-3">
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 mb-2">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="font-heading font-medium">Active Tabs</span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {selectedContextTabs.map(tab => (
                <div
                  key={tab.id}
                  className="selected-tab-chip flex items-center gap-2 pl-3 pr-2 py-2 rounded-2xl bg-gradient-to-r from-emerald-50 to-emerald-100/80 text-emerald-800 border border-emerald-200/60 shadow-sm shrink-0 hover:from-emerald-100 hover:to-emerald-150 hover:shadow-md transition-all duration-200 message-enter backdrop-blur-sm"
                  title={tab.title}
                >
                  <div className="w-4 h-4 rounded-lg overflow-hidden bg-white/50 flex items-center justify-center">
                    {tab.favIconUrl ? (
                      <img src={tab.favIconUrl} alt="" className="w-full h-full object-contain" />
                    ) : (
                      <div className="w-2 h-2 bg-emerald-400 rounded-sm" />
                    )}
                  </div>
                  <span className="text-xs max-w-[120px] truncate font-medium">
                    {tab.title}
                  </span>
                  <button
                    type="button"
                    className="ml-1 inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-emerald-200/60 text-sm text-emerald-600 hover:text-emerald-800 transition-colors"
                    aria-label={`Remove ${tab.title} from selection`}
                    onClick={() => handleRemoveSelectedTab(tab.id)}
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {showTabSelector && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <LazyTabSelector
              isOpen={showTabSelector}
              onClose={handleTabSelectorClose}
              onTabSelect={handleTabSelected}
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full">
          <div className="relative">
            {/* If voice session is active, show voice indicator instead of textarea */}
            {voiceActive ? (
              <div className={cn(
                'flex items-center justify-between gap-3 rounded-md border border-border bg-white px-3 py-2',
                'shadow-sm'
              )}>
                <div className="flex items-center gap-2 text-sm">
                  <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-medium">Voice call active in popup</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    onClick={handleEndVoice}
                    size="sm"
                    variant="destructive"
                    className="h-9 rounded-full px-3 shadow-md"
                    aria-label="End voice chat"
                  >
                    <PhoneOff className="w-4 h-4 mr-1" />
                    End
                  </Button>
                </div>
              </div>
            ) : (
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={getPlaceholder()}
                disabled={isProcessing}
                className={cn(
                  'min-h-[60px] resize-none pr-12 text-sm w-full',
                  'bg-white border border-border',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  'rounded-md px-3 py-2',
                  'placeholder:text-muted-foreground',
                  isProcessing && 'opacity-60 cursor-not-allowed'
                )}
                rows={2}
              />
            )}

            {/* Slash command palette */}
            {showSlashPalette && (
              <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 bg-black/60 backdrop-blur-sm">
                <div className="w-full max-w-md">
                  <div className="bg-white rounded-lg shadow-xl border overflow-hidden">
                    <SlashCommandPalette
                      overlay
                      searchQuery={input}
                      onSelectAgent={(agentId) => {
                        const agent = agents.find(a => a.id === agentId)
                        if (!agent) return
                        const contextTabs = getContextTabs()
                        const tabIds = contextTabs.length > 0 ? contextTabs.map(tab => tab.id) : undefined
                        setProcessing(true)
                        sendMessage(MessageType.EXECUTE_QUERY, {
                          query: agent.goal,
                          tabIds,
                          source: 'sidepanel',
                          metadata: {
                            source: 'sidepanel',
                            executionMode: 'predefined',
                            predefinedPlan: {
                              agentId: agent.id,
                              steps: agent.steps,
                              goal: agent.goal,
                              name: agent.name
                            }
                          }
                        })
                        setInput('')
                        setShowSlashPalette(false)
                        textareaRef.current?.focus()
                      }}
                      onClose={() => {
                        setShowSlashPalette(false)
                        if (input === '/') setInput('')
                        textareaRef.current?.focus()
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Action button: send when input has text; mic when empty and not processing/active */}
            {!voiceActive && (
              <div className="absolute right-2 bottom-2">
                {input.trim().length > 0 ? (
                  <Button
                    type="submit"
                    disabled={isProcessing}
                    size="sm"
                    className={cn(
                      'h-9 w-9 p-0 rounded-full',
                      'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white',
                      'shadow-lg ring-1 ring-emerald-400/40 hover:brightness-105'
                    )}
                    variant="default"
                    aria-label="Send message"
                  >
                    {isProcessing ? (
                      <Loader className="w-4 h-4 animate-spin" />
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    )}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    disabled={isProcessing}
                    onClick={handleStartVoice}
                    size="sm"
                    className={cn(
                      'h-9 w-9 p-0 rounded-full',
                      'bg-gradient-to-br from-sky-500 to-blue-600 text-white',
                      'shadow-lg ring-1 ring-sky-400/40 hover:brightness-105'
                    )}
                    variant="default"
                    aria-label="Start voice chat"
                  >
                    <Mic className="w-4 h-4" />
                  </Button>
                )}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
