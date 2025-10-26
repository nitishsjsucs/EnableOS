import React from 'react'
import { AlertCircle, X, ExternalLink } from 'lucide-react'
import { cn } from '@/sidepanel/lib/utils'

interface BrowserUpgradeNoticeProps {
  currentVersion: string | null
  onDismiss?: () => void
  className?: string
}

export function BrowserUpgradeNotice({ currentVersion, onDismiss, className }: BrowserUpgradeNoticeProps) {
  const handleUpgradeClick = () => {
    chrome.tabs.create({ url: 'https://enable.app/releases/latest' })
  }

  return (
    <div
      className={cn(
        "relative flex items-center gap-3 rounded-xl border border-brand/30 border-l-4 border-l-brand/70 bg-card p-4",
        className
      )}
    >
      {/* Icon */}
      <AlertCircle className="h-5 w-5 flex-shrink-0 text-brand" />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground">
          Extension Update Required
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          You're using version {currentVersion || 'an older version'}. Please upgrade to use Teach mode.
        </p>
      </div>

      {/* Action Button */}
      <button
        onClick={handleUpgradeClick}
        className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-brand bg-transparent px-3 py-1.5 text-xs font-medium text-brand transition-colors hover:bg-brand hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Update Extension
        <ExternalLink className="h-3 w-3" />
      </button>

      {/* Dismiss button */}
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="flex-shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
