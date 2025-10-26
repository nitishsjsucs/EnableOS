import React, { memo, useState } from 'react'
import { Button } from '@/sidepanel/components/ui/button'
import { useSidePanelPortMessaging } from '@/sidepanel/hooks'
import { MessageType } from '@/lib/types/messaging'
import { useAnalytics } from '../hooks/useAnalytics'
import { SettingsModal } from './SettingsModal'
import { HelpSection } from './HelpSection'
// import { ExperimentModal } from './ExperimentModal'  // Removed - old evals system deprecated
import { HelpCircle, Settings, Pause, RotateCcw, Plus, Trash2, Copy } from 'lucide-react'
import { useSettingsStore } from '@/sidepanel/stores/settingsStore'
import { useEffect } from 'react'
import { z } from 'zod'
import { BrowserOSProvidersConfig, BrowserOSProvidersConfigSchema } from '@/lib/llm/settings/types'
import { MCP_SERVERS, type MCPServerConfig } from '@/config/mcpServers'

// Feature flag to enable/disable MCP connector dropdown
const MCP_FEATURE_ENABLED = true

interface HeaderProps {
  onReset: () => void
  showReset: boolean  // This now means "has messages to reset"
  isProcessing: boolean
  isTeachMode?: boolean  // Hide pause/reset buttons in teach mode
}

/**
 * Header component for the sidepanel
 * Displays title, connection status, and action buttons (pause/reset)
 * Memoized to prevent unnecessary re-renders
 */
export const Header = memo(function Header({ onReset, showReset, isProcessing, isTeachMode = false }: HeaderProps) {
  const { sendMessage, connected, addMessageListener, removeMessageListener } = useSidePanelPortMessaging()
  const { trackClick } = useAnalytics()
  const [showSettings, setShowSettings] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [showMCPDropdown, setShowMCPDropdown] = useState(false)
  const [mcpInstallStatus, setMcpInstallStatus] = useState<{ message: string; type: 'error' | 'success' } | null>(null)
  const [installedServers, setInstalledServers] = useState<any[]>([])
  const { theme } = useSettingsStore()
  
  const handleCancel = () => {
    trackClick('pause_task')
    sendMessage(MessageType.CANCEL_TASK, {
      reason: 'User clicked pause button',
      source: 'sidepanel'
    })
  }
  
  const handleReset = () => {
    trackClick('reset_conversation')
    // Send reset message to background
    sendMessage(MessageType.RESET_CONVERSATION, {
      source: 'sidepanel'
    })
    
    // Clear local state
    onReset()
  }

  const handleSettingsClick = () => {
    trackClick('open_settings')
    setShowSettings(true)
  }

  const handleOpenOptions = async () => {
    trackClick('open_options_page')
    try {
      // Try the standard API first
      await chrome.runtime.openOptionsPage()
    } catch (error) {
      // Fallback: manually create tab with options page URL
      // This handles cases where openOptionsPage() fails after browser restart
      try {
        await chrome.tabs.create({
          url: chrome.runtime.getURL('browseros-settings.html')
        })
      } catch (fallbackError) {
        console.error('Failed to open options page:', fallbackError)
      }
    }
  }

  const handleMCPInstall = (serverId: string) => {
    trackClick(`mcp_install_${serverId}`)
    setShowMCPDropdown(false)
    sendMessage(MessageType.MCP_INSTALL_SERVER, { serverId })
  }

  const handleMCPDelete = (instanceId: string, serverName: string) => {
    trackClick(`mcp_delete_${serverName}`)
    if (confirm(`Are you sure you want to remove ${serverName}?`)) {
      sendMessage(MessageType.MCP_DELETE_SERVER, { instanceId })
    }
  }

  const fetchInstalledServers = () => {
    sendMessage(MessageType.MCP_GET_INSTALLED_SERVERS, {})
  }

  // Close dropdown when clicking outside and fetch servers when opening
  useEffect(() => {
    if (!showMCPDropdown) return
    
    // Fetch installed servers when dropdown opens
    fetchInstalledServers()
    
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('.mcp-dropdown-container')) {
        setShowMCPDropdown(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showMCPDropdown])

  // Load installed servers for MCP dropdown
  useEffect(() => {
    const handler = (payload: any) => {
      if (payload && payload.status === 'success' && payload.data) {
        // Handle installed servers response
        if (payload.data.servers) {
          setInstalledServers(payload.data.servers)
        }
      }
    }
    addMessageListener<any>(MessageType.WORKFLOW_STATUS, handler)
    return () => removeMessageListener<any>(MessageType.WORKFLOW_STATUS, handler)
  }, [])

  // Listen for MCP server installation/deletion status
  useEffect(() => {
    const handler = (payload: any) => {
      if (payload.status === 'success') {
        // Get server name from config for display
        const serverName = MCP_SERVERS.find(s => s.id === payload.serverId)?.name || payload.serverId
        setMcpInstallStatus({
          message: `${serverName} connected successfully!`,
          type: 'success'
        })
        // Refresh installed servers list after successful installation
        fetchInstalledServers()
      } else if (payload.status === 'deleted') {
        setMcpInstallStatus({
          message: 'Server removed successfully',
          type: 'success'
        })
        // Refresh installed servers list after successful deletion
        fetchInstalledServers()
      } else if (payload.status === 'auth_failed') {
        setMcpInstallStatus({
          message: payload.error || 'Authentication failed. Please try again.',
          type: 'error'
        })
      } else if (payload.status === 'error') {
        setMcpInstallStatus({
          message: payload.error || 'Operation failed. Please try again.',
          type: 'error'
        })
      }
      
      // Clear message after 5 seconds
      setTimeout(() => setMcpInstallStatus(null), 5000)
    }
    
    addMessageListener<any>(MessageType.MCP_SERVER_STATUS, handler)
    return () => removeMessageListener<any>(MessageType.MCP_SERVER_STATUS, handler)
  }, [])

  return (
    <>
      <header 
        className="relative flex items-center justify-between h-14 px-4 bg-background border-b border-border/30 backdrop-blur-sm"
        role="banner"
      >
        {/* Centered EnableOS logo */}
        <div className="absolute left-1/2 transform -translate-x-1/2">
          <h1 className="text-lg font-heading font-semibold text-neutral-900 tracking-tight select-none">
            EnableOS
          </h1>
        </div>
        {/* Left side - connection status only */}
        <div className="flex items-center">
          {!connected && (
            <div className="px-2 py-1 bg-amber-50 text-amber-700 text-xs rounded-full border border-amber-200">
              Disconnected
            </div>
          )}
        </div>

        {/* Right side - settings and action buttons */}
        <nav className="flex items-center gap-1" role="navigation" aria-label="Application controls">
          {/* Settings button */}
          <Button
            onClick={handleSettingsClick}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 rounded-lg hover:bg-emerald-50 hover:text-emerald-700 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500"
            aria-label="Open settings"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </Button>



          {/* Show Pause button if processing and NOT in teach mode */}
          {isProcessing && !isTeachMode && (
            <Button
              onClick={handleCancel}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors focus-visible:ring-2 focus-visible:ring-red-500"
              aria-label="Pause current task"
              title="Pause"
            >
              <Pause className="w-4 h-4" />
            </Button>
          )}

          {/* Show Reset button if has messages and NOT in teach mode */}
          {showReset && !isTeachMode && (
            <Button
              onClick={handleReset}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-lg hover:bg-amber-50 hover:text-amber-600 transition-colors focus-visible:ring-2 focus-visible:ring-amber-500"
              aria-label="Reset conversation"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          )}
        </nav>
      </header>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />

      {/* Help Modal */}
      <HelpSection
        isOpen={showHelp}
        onClose={() => setShowHelp(false)}
      />
    </>
  )
})