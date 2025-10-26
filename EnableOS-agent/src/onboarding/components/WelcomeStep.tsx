import React from 'react'
import { useOnboardingStore } from '../stores/onboardingStore'
import { NavigationControls } from './ui/NavigationControls'

export function WelcomeStep() {
  const { nextStep } = useOnboardingStore()

  return (
    <div className="flex flex-col items-center justify-center text-center space-y-10 max-w-5xl mx-auto px-4 py-8">
      {/* Logo with glow effect */}
      <div className="flex items-center justify-center mb-2">
        <img
          src="/assets/product_logo_svg.svg"
          alt="Enable logo"
          className="h-24 w-auto"
        />
      </div>

      {/* Hero heading with staggered animation */}
      <div className="space-y-4">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold tracking-tight leading-tight px-4 text-foreground">
          Welcome to EnableOS
        </h1>
        <p className="text-lg sm:text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium px-4">
          The accessibility-first agentic browser
        </p>
        <p className="text-sm sm:text-base text-muted-foreground/80 max-w-xl mx-auto leading-relaxed px-4">
          Navigate the web with voice commands, eye tracking, and intelligent automation. Built for everyone, especially those who need assistive technologies.
        </p>
      </div>

      {/* Accessibility feature highlights with enhanced cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto pt-6 px-4">
        <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-2xl border border-border bg-card">
          <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-emerald-600">
            <svg
              className="w-7 h-7 text-emerald-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            </svg>
          </div>
          <h3 className="font-heading font-bold text-base">Voice Control</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Navigate and control the web with natural speech commands
          </p>
        </div>

        <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-2xl border border-border bg-card">
          <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-emerald-600">
            <svg
              className="w-7 h-7 text-emerald-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
          </div>
          <h3 className="font-heading font-bold text-base">Eye Tracking</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Control your cursor and clicks with precise eye movements
          </p>
        </div>

        <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-2xl border border-border bg-card">
          <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-emerald-600">
            <svg
              className="w-7 h-7 text-emerald-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="font-heading font-bold text-base">Smart Simplification</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Automatically simplify complex websites for better readability
          </p>
        </div>
      </div>

      {/* Navigation */}
      <NavigationControls
        onNext={nextStep}
        nextLabel="Get Started"
        className="pt-10"
      />
    </div>
  )
}
