import React, { useState, useEffect } from 'react'
import { cn } from '@/sidepanel/lib/utils'
import { ChevronDown, ChevronRight, Brain } from 'lucide-react'
import { MarkdownContent } from './shared/Markdown'
import type { Message } from '../stores/chatStore'

interface GroupedThinkingSectionProps {
  messages: Message[]
  isLatest?: boolean  // For shimmer effect on last message
  isTaskCompleted?: boolean  // Auto-collapse when task is completed
  className?: string
}

/**
 * GroupedThinkingSection - groups consecutive thinking messages under single collapsible block
 * Like Windsurf/Cursor behavior where all thinking is consolidated
 */
export function GroupedThinkingSection({ messages, isLatest = false, isTaskCompleted = false, className }: GroupedThinkingSectionProps) {
  const [isExpanded, setIsExpanded] = useState(true)  // Default expanded
  
  // Auto-collapse immediately when task is completed
  useEffect(() => {
    if (isTaskCompleted && !isLatest) {
      // Immediate smooth collapse when result appears
      setIsExpanded(false)
    }
  }, [isTaskCompleted, isLatest])
  
  if (messages.length === 0) return null

  return (
    <div className={cn('w-full', className)}>
      {/* Minimal Thinking Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          'flex items-center gap-3 w-full py-2 px-3 rounded-lg transition-colors duration-200',
          'hover:bg-muted/40 text-left group border border-transparent hover:border-border/30'
        )}
      >
        <div className="flex items-center gap-3 flex-1">
          {/* Brain icon */}
          <Brain className="w-4 h-4 text-muted-foreground/70" />
          
          {/* Clean title */}
          <span className="text-sm text-muted-foreground/80">
            Thinking
          </span>
        </div>

        {/* Minimal expand/collapse icon */}
        <div className="text-muted-foreground/60 transition-transform duration-200">
          {isExpanded ? (
            <ChevronDown className="w-3 h-3" />
          ) : (
            <ChevronRight className="w-3 h-3" />
          )}
        </div>
      </button>

      {/* Grouped Thinking Content with smooth collapse animation */}
      <div className={cn(
        "transition-all duration-300 ease-out overflow-hidden",
        isExpanded ? "max-h-none opacity-100 mt-2" : "max-h-0 opacity-0 mt-0"
      )}>
        <div className="ml-7 pl-3 border-l border-border/30 space-y-1.5 bg-muted/20 rounded-r-lg py-2">
          {messages.map((message, index) => {
            const isLastMessage = index === messages.length - 1
            const showShimmer = isLatest && isLastMessage
            
            return (
              <div key={message.msgId} className="relative">
                {showShimmer ? (
                  // Latest thinking with subtle shimmer
                  <div className="relative">
                    <MarkdownContent
                      content={message.content}
                      className="break-words text-xs text-muted-foreground/70 leading-relaxed"
                      compact={true}
                    />
                    {/* Subtle shimmer effect */}
                    <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-transparent via-background/20 to-transparent animate-shimmer bg-[length:200%_100%]" />
                  </div>
                ) : (
                  // Regular thinking content
                  <MarkdownContent
                    content={message.content}
                    className="break-words text-xs text-muted-foreground/70 leading-relaxed"
                    compact={true}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
