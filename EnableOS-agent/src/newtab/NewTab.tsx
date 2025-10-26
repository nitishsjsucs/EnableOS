import React, { useEffect, useState } from 'react'
import { CommandInput } from './components/CommandInput'
import { CreateAgentPage } from './pages/CreateAgentPage'
import { UserAgentsSection } from './components/UserAgentsSection'
import { useSettingsStore } from '@/sidepanel/stores/settingsStore'
import { useAgentsStore } from './stores/agentsStore'
import { Settings } from 'lucide-react'

export function NewTab() {
  const { theme, fontSize } = useSettingsStore()
  const [currentView, setCurrentView] = useState<'main' | 'create-agent'>('main')
  const { loadAgents } = useAgentsStore()

  // Load agents from storage on mount
  useEffect(() => {
    // Load agents from storage
    chrome.storage.local.get('agents', (result) => {
      if (result.agents) {
        loadAgents(result.agents)
      }
    })
  }, [loadAgents])

  // Apply font size and ensure light mode (EnableOS design)
  useEffect(() => {
    document.documentElement.style.setProperty('--app-font-size', `${fontSize}px`)
    // EnableOS is light mode only
    const root = document.documentElement
    root.classList.remove('dark', 'gray')
    // Set page title
    document.title = 'EnableOS - New Tab'
  }, [fontSize])

  // Listen for font size changes from other tabs/views
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'nxtscape-settings' && e.newValue) {
        try {
          const newSettings = JSON.parse(e.newValue)
          const newFontSize = newSettings?.state?.fontSize

          // Update font size if changed
          if (newFontSize && newFontSize !== fontSize) {
            document.documentElement.style.setProperty('--app-font-size', `${newFontSize}px`)
            useSettingsStore.setState({ fontSize: newFontSize })
          }
        } catch (err) {
          console.error('Failed to parse settings from storage:', err)
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [fontSize])
  
  // Render create agent page if view is set
  if (currentView === 'create-agent') {
    return <CreateAgentPage onBack={() => setCurrentView('main')} />
  }
  
  
  return (
    <div className="min-h-screen bg-background relative font-serif">
      {/* Top Right Controls - Clean settings access */}
      <div className="absolute top-6 right-6 z-10 flex items-center gap-2">
        {/* Settings Button */}
        <button
          type="button"
          className="p-2.5 rounded-lg bg-background border border-neutral-200 shadow-sm hover:bg-neutral-50 hover:shadow-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          aria-label="Open settings"
          onClick={() => chrome.runtime.openOptionsPage()}
        >
          <Settings size={18} className="text-neutral-600" />
        </button>
      </div>
      
      {/* Main Content - Elegant centered layout */}
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-2xl -mt-16">
          {/* EnableOS Branding - Product logo */}
          <div className="text-center mb-12">
            <div className="mb-3">
              <img 
                src="assets/product_logo_name_22_2x.png" 
                alt="EnableOS" 
                className="h-16 mx-auto"
              />
            </div>
            {/* <p className="text-lg text-neutral-600 max-w-md mx-auto leading-relaxed">
              Your intelligent browser automation assistant
            </p> */}
          </div>
          
          {/* Command Input - Clean and Accessible */}
          <div className="mb-8">
            <CommandInput onCreateAgent={() => setCurrentView('create-agent')} />
          </div>
        </div>
        
        {/* User Agents Section - Clean card-based layout */}
        <div className="w-full max-w-4xl mt-8">
          <UserAgentsSection onEditAgent={() => setCurrentView('create-agent')} />
        </div>
      </div>
    </div>
  )
}