import React, { useState, useRef, useEffect } from 'react'
import { MessageList } from './MessageList'
import { ChatInput } from './ChatInput'
import { SelectTabsButton } from './SelectTabsButton'
import { useChatStore } from '../stores/chatStore'
import { ErrorBoundary } from './ErrorBoundary'
import { useAnalytics } from '../hooks/useAnalytics'
import { ArrowDown } from 'lucide-react'
import { useSidePanelPortMessaging } from '@/sidepanel/hooks'
import { MessageType } from '@/lib/types/messaging'

interface ChatProps {
  isConnected: boolean
}

/**
 * Main chat container component
 * Orchestrates the layout and manages the overall chat interface
 */
export function Chat({ isConnected }: ChatProps) {
  const { messages, isProcessing } = useChatStore()
  const [isUserScrolling, setIsUserScrolling] = useState(false)
  const [showSelectTabsButton, setShowSelectTabsButton] = useState(false)
  const messageListRef = useRef<HTMLDivElement>(null)
  const { trackFeature } = useAnalytics()
  const { addMessageListener, removeMessageListener } = useSidePanelPortMessaging()

  const handleScrollToBottom = () => {
    if (messageListRef.current) {
      messageListRef.current.scrollTo({
        top: messageListRef.current.scrollHeight,
        behavior: 'smooth'
      })
      setIsUserScrolling(false)
    }
  }

  const toggleSelectTabsButton = () => {
    setShowSelectTabsButton(prev => !prev)
  }

  // Note: MCP server status messages are handled by the Header component's toast notifications
  // We don't show them in the chat to keep the conversation clean

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-background to-background/95 relative">
      {/* Sidebar-specific ambient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/30 via-transparent to-transparent pointer-events-none" />
      
      {/* Main content - elegant scrollable area with sidebar optimizations */}
      <div className="flex-1 min-h-0 relative z-10">
        <ErrorBoundary
          fallback={(error, reset) => (
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="text-center space-y-4 max-w-sm">
                <div className="w-12 h-12 bg-gradient-to-br from-red-50 to-red-100 rounded-2xl flex items-center justify-center mx-auto border border-red-200">
                  <div className="w-5 h-5 bg-red-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-neutral-900 mb-2 text-sm">Something went wrong</h3>
                  <p className="text-neutral-600 text-xs mb-4 leading-relaxed">Failed to load the conversation. This might be a temporary issue.</p>
                  <button 
                    onClick={reset}
                    className="text-xs bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-4 py-2 rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 shadow-sm hover:shadow-md focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          )}
        >
          <main id="main-content" className="h-full min-h-0 relative">
            <MessageList 
              messages={messages} 
              isProcessing={isProcessing}
              onScrollStateChange={setIsUserScrolling}
              scrollToBottom={handleScrollToBottom}
              containerRef={messageListRef}
            />
          </main>
        </ErrorBoundary>
      </div>
      
      {/* Scroll to bottom button - creative sidebar-optimized design */}
      {isUserScrolling && (
        <div className="relative h-0 z-30">
          <button
            onClick={() => {
              trackFeature('scroll_to_bottom')
              handleScrollToBottom()
            }}
            className="absolute -top-14 right-3 p-3 bg-gradient-to-r from-emerald-500 to-emerald-600 border border-emerald-400/30 rounded-2xl shadow-lg hover:shadow-xl hover:from-emerald-600 hover:to-emerald-700 transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 backdrop-blur-sm group"
            aria-label="Scroll to bottom of messages"
            type="button"
          >
            <ArrowDown className="w-4 h-4 text-white group-hover:animate-bounce" />
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300" />
          </button>
        </div>
      )}
      
      {/* Select Tabs Button - sidebar-optimized design with error boundary */}
      {showSelectTabsButton && (
        <ErrorBoundary
          fallback={(error, reset) => (
            <div className="mx-4 mb-2 px-4 py-3 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60 rounded-xl">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-amber-100 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-amber-500 rounded-full" />
                </div>
                <p className="text-sm text-amber-800 flex-1">
                  Tab selector error. <button onClick={reset} className="underline font-medium hover:text-amber-900">Reset</button>
                </p>
              </div>
            </div>
          )}
        >
          <div className="px-4 pb-2">
            <SelectTabsButton />
          </div>
        </ErrorBoundary>
      )}
      
      {/* Chat Input - creative sidebar-optimized design */}
      <ErrorBoundary
        fallback={(error, reset) => (
          <div className="m-4 p-4 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200/60 rounded-2xl">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-red-100 to-red-200 rounded-xl flex items-center justify-center mt-0.5">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm font-heading font-semibold text-red-900 mb-1">Input System Error</p>
                <p className="text-xs text-red-700 leading-relaxed mb-3">
                  The accessibility input interface failed to initialize. This affects voice commands and text input.
                </p>
                <button 
                  onClick={reset} 
                  className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 transition-colors focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  Restart Input System
                </button>
              </div>
            </div>
          </div>
        )}
      >
        <ChatInput 
          isConnected={isConnected}
          isProcessing={isProcessing}
          onToggleSelectTabs={toggleSelectTabsButton}
          showSelectTabsButton={showSelectTabsButton}
        />
      </ErrorBoundary>
      
    </div>
  )
}