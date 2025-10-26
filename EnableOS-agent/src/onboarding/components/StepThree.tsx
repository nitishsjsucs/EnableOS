import React, { useState } from 'react'
import { useOnboardingStore } from '../stores/onboardingStore'
import { NavigationControls } from './ui/NavigationControls'

export function StepThree() {
  const { nextStep, previousStep } = useOnboardingStore()
  const [executingExample, setExecutingExample] = useState<string | null>(null)

  const exampleQueries = [
    {
      id: 'voice-control',
      title: 'Navigate with Voice Commands',
      description: 'Say "Read this article aloud" or "Simplify this page"',
      query: 'Read this article aloud and simplify the layout',
      url: 'https://news.google.com',
      clickable: true,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
          />
        </svg>
      )
    },
    {
      id: 'eye-tracking',
      title: 'Control with Eye Movements',
      description: 'Look at elements to select them, blink to click',
      query: 'Enable eye tracking mode for hands-free browsing',
      url: 'chrome://newtab/',
      clickable: true,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
  )
    },
    {
      id: 'accessibility-mode',
      title: 'Smart Page Simplification',
      description: 'Automatically remove clutter and enhance readability',
      query: 'Simplify this page and increase text size for better readability',
      url: 'https://news.google.com',
      clickable: true,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      )
    },
    {
      id: 'keyboard-navigation',
      title: 'Keyboard-Only Navigation',
      description: 'Navigate any website using only keyboard shortcuts and voice commands',
      query: 'Navigate this page using only keyboard shortcuts',
      clickable: false,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
      )
    },
    {
      id: 'split-view',
      title: 'Split-View AI on Any Page',
      description: 'Open ChatGPT, Claude, or Gemini alongside any website. Get help while you work — summarize articles, draft responses, or analyze data without switching tabs.',
      query: '',
      clickable: false,
      icon: (
        <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 5a2 2 0 012-2h12a2 2 0 012 2v6H4V5z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 13h7v6H6a2 2 0 01-2-2v-4zm9 0h7v4a2 2 0 01-2 2h-5v-6z"
          />
        </svg>
      )
    },
    {
      id: 'private-default',
      title: 'Private by Default',
      description: 'Run AI locally with Ollama or bring your own API keys. Your data never leaves your machine unless you choose.',
      query: '',
      clickable: false,
      icon: (
        <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 10V8a6 6 0 1112 0v2m-1 0h-10a2 2 0 00-2 2v7a2 2 0 002 2h10a2 2 0 002-2v-7a2 2 0 00-2-2z"
          />
        </svg>
      )
    }
  ]

  const handleTryExample = async (example: typeof exampleQueries[0]) => {
    try {
      setExecutingExample(example.id)

      // Create a new tab with the specified URL
      const newTab = await chrome.tabs.create({
        url: example.url,
        active: true
      })

      if (!newTab?.id) {
        setExecutingExample(null)
        return
      }

      // Wait for the tab to load
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Determine if this should be chat mode or browse mode
      const chatMode = example.id === 'chat-mode'

      await chrome.runtime.sendMessage({
        type: 'NEWTAB_EXECUTE_QUERY',
        tabId: newTab.id,
        query: example.query,
        chatMode: chatMode,
        metadata: {
          source: 'onboarding',
          executionMode: 'dynamic'
        }
      })

      await chrome.sidePanel.open({ tabId: newTab.id })

      setTimeout(() => {
        setExecutingExample(null)
      }, 500)
    } catch (error) {
      console.error('[Onboarding] Error executing example:', error)
      setExecutingExample(null)
    }
  }

  return (
    <div className="flex flex-col space-y-8 max-w-5xl mx-auto px-4">
      {/* Header */}
      <div className="text-center space-y-4 pt-16">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-foreground">
          Experience Accessible Browsing
        </h2>
        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Try voice commands, eye tracking, and intelligent page simplification designed for everyone.
        </p>
      </div>

      {/* Try These Examples Section */}
      <div className="space-y-5">
        <div className="text-center">
          <h3 className="text-2xl font-heading font-bold">Try These Accessibility Features</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {exampleQueries.filter(ex => ex.clickable).map((example, index) => {
            const isExecuting = executingExample === example.id

            return (
              <button
                key={example.id}
                onClick={() => handleTryExample(example)}
                disabled={isExecuting}
                className="group relative flex flex-col bg-card border border-border rounded-xl p-5 text-left transition-transform duration-200 hover:-translate-y-1 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {/* Icon, Title & Calls to action */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-brand/15 flex items-center justify-center text-brand group-hover:scale-105 transition-transform duration-200">
                      {example.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-heading font-bold text-base mb-1 leading-tight">{example.title}</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {example.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex-shrink-0 self-start">
                    {isExecuting ? (
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-brand/20 text-brand rounded-full text-xs font-semibold border border-brand/40">
                        <svg className="w-3.5 h-3.5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                          />
                        </svg>
                        Opening...
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-background/80 border border-border/50 rounded-full text-xs font-semibold text-muted-foreground group-hover:text-brand group-hover:border-brand/40 group-hover:bg-brand/10 transition-all duration-200">
                        Try it
                        <svg className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>

                {/* Example Query */}
                <div className="mt-auto">
                  <div className="p-2.5 bg-card border border-border rounded-lg">
                    <p className="text-xs font-mono text-foreground font-medium leading-relaxed">
                      "{example.query}"
                    </p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <NavigationControls onPrevious={previousStep} onNext={nextStep} />
    </div>
  )
}
