import React from 'react'
import { useOnboardingStore } from '../stores/onboardingStore'
import { ProgressBar } from './ui/ProgressBar'

interface OnboardingLayoutProps {
  children: React.ReactNode
}

export function OnboardingLayout({ children }: OnboardingLayoutProps) {
  const { currentStep } = useOnboardingStore()

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-serif">
      {/* Progress bar - elegant top indicator */}
      {currentStep > 0 && currentStep < 4 && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-neutral-200">
          <ProgressBar />
        </div>
      )}

      {/* Main content - spacious layout */}
      <div className={`flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12 ${currentStep > 0 && currentStep < 4 ? 'pt-28 sm:pt-32' : ''}`}>
        <div className="w-full max-w-4xl">
          {children}
        </div>
      </div>

      {/* Footer - EnableOS branding */}
      <div className="py-6 text-center">
        <div className="text-sm text-neutral-500 space-y-1">
          <p className="font-heading font-medium text-neutral-700">EnableOS</p>
          <p>&copy; {new Date().getFullYear()} · Your intelligent browser automation assistant</p>
        </div>
      </div>
    </div>
  )
}
