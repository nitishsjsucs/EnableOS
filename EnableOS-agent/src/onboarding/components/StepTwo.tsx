import React from 'react'
import { useOnboardingStore } from '../stores/onboardingStore'
import { NavigationControls } from './ui/NavigationControls'

export function StepTwo() {
  const { nextStep, previousStep } = useOnboardingStore()

  const handleOpenSettings = () => {
    chrome.tabs.create({ url: 'chrome://settings/enable' })
  }

  return (
    <div className="flex flex-col space-y-10 max-w-5xl mx-auto px-4">
      {/* Header */}
      <div className="text-center space-y-4 pt-16">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-foreground">
          Connect Your AI Assistant
        </h2>
        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Connect to AI providers to power voice commands, intelligent navigation, and accessibility features with your own API keys
        </p>
      </div>

      {/* Why BYOK - Compact Grid */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          {
            icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>,
            title: 'Privacy First',
            desc: 'Your keys, your data'
          },
          {
            icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>,
            title: 'Voice Powered',
            desc: 'Natural speech control'
          },
          {
            icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
            title: 'Accessible',
            desc: 'Built for everyone'
          }
        ].map((item, index) => (
          <div
            key={item.title}
            className="bg-card border border-border rounded-xl p-4 text-center transition-transform duration-200 hover:-translate-y-1"
          >
            <div className="w-10 h-10 mx-auto rounded-lg bg-muted flex items-center justify-center text-brand mb-3">
              {item.icon}
            </div>
            <h4 className="font-heading font-bold text-sm mb-1">{item.title}</h4>
            <p className="text-xs text-muted-foreground">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* CTA Section */}
      <div className="flex flex-col items-center gap-5 bg-muted/40 dark:bg-muted/20 border border-border/60 dark:border-border/40 rounded-2xl p-8">
        <div className="text-center space-y-2 max-w-xl">
          <h3 className="text-xl font-heading font-bold">Ready to Configure Your Keys?</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Set up now or configure later from settings. Your API keys are stored securely and never leave your device.
          </p>
        </div>

        <button
          onClick={handleOpenSettings}
          className="group relative px-10 py-4 bg-brand text-white font-semibold rounded-xl transition-transform duration-200 hover:-translate-y-0.5"
        >
          <span className="relative z-10 flex items-center gap-3">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
            Configure API Keys
            <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </span>
        </button>

        <p className="text-center text-xs text-muted-foreground">
          💡 Access settings anytime: <code className="px-2 py-1 bg-background/90 border border-border/50 rounded font-mono text-xs">chrome://settings/enable</code>
        </p>
      </div>

      <NavigationControls
        className="pt-4"
        onPrevious={previousStep}
        onNext={nextStep}
        nextLabel="Next Step"
      />
    </div>
  )
}
