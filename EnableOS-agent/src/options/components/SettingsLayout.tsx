import React, { useState, useEffect } from 'react'
import { useSettingsStore } from '@/sidepanel/stores/settingsStore'
import {
  Bot, Settings, Menu, X, Moon, Sun, Cloud, Server, ScanSearch, Info, LogIn
} from 'lucide-react'

interface SidebarItem {
  id: string
  label: string
  icon: React.ElementType
  disabled?: boolean
}

const mainSidebarItems: SidebarItem[] = [
  { id: 'browseros-ai', label: 'Language Models', icon: Bot },
  { id: 'mcp', label: 'Model Context Protocol', icon: Server },
  { id: 'search-providers', label: 'Search Providers', icon: ScanSearch },
  { id: 'revisit-onboarding', label: 'Revisit Setup', icon: LogIn }
]

const bottomSidebarItems: SidebarItem[] = [
  { id: 'about', label: 'About EnableOS', icon: Info }
]

interface SettingsLayoutProps {
  children: React.ReactNode
  activeSection?: string
  onSectionChange?: (section: string) => void
}

export function SettingsLayout({ children, activeSection: controlledSection, onSectionChange }: SettingsLayoutProps) {
  const [internalActiveSection, setInternalActiveSection] = useState('browseros-ai')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const activeSection = controlledSection ?? internalActiveSection

  // Close sidebar on larger screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setSidebarOpen(false)
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleSectionClick = (sectionId: string, disabled?: boolean) => {
    if (!disabled) {
      // Handle special case for revisit onboarding
      if (sectionId === 'revisit-onboarding') {
        handleRevisitOnboarding()
        setSidebarOpen(false)
        return
      }

      if (onSectionChange) {
        onSectionChange(sectionId)
      } else {
        setInternalActiveSection(sectionId)
      }
      setSidebarOpen(false)
    }
  }



  const handleRevisitOnboarding = async () => {
    try {
      // Clear onboarding completion flag
      await chrome.storage.local.remove('hasCompletedOnboarding')

      // Open onboarding page in a new tab
      const onboardingUrl = chrome.runtime.getURL('onboarding.html')
      await chrome.tabs.create({ url: onboardingUrl })
    } catch (error) {
      console.error('Failed to open onboarding:', error)
    }
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Header - Clean EnableOS branding */}
      <header className="h-16 flex items-center px-6 bg-background border-b border-neutral-200 shrink-0">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-4">
            {/* Mobile menu button */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition-colors md:hidden focus-visible:ring-2 focus-visible:ring-emerald-500"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* EnableOS Settings Title */}
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-heading font-semibold text-neutral-900 tracking-tight">EnableOS</h1>
              <span className="text-neutral-400">•</span>
              <span className="text-base font-medium text-neutral-600">Settings</span>
            </div>
          </div>

          {/* Settings icon for visual balance */}
          <div className="p-2 text-neutral-400">
            <Settings className="w-5 h-5" />
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 min-h-0">
        {/* Sidebar - elegant navigation */}
        <aside
          className={`
            bg-background border-r border-neutral-200 fixed md:relative w-[260px] h-full z-30 md:z-auto
            transform transition-transform md:transform-none
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          `}
        >
          <div className="flex flex-col h-full">
            {/* Sidebar Header - Mobile only */}
            <div className="flex md:hidden items-center justify-between p-4 border-b border-neutral-200">
              <h2 className="text-lg font-heading font-semibold text-neutral-900">Navigation</h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 hover:bg-neutral-100 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sidebar Items */}
            <div className="flex-1 overflow-y-auto py-4 flex flex-col">
              {/* Main Items */}
              <div className="flex-1 space-y-1 px-3">
                {mainSidebarItems.map((item) => {
                  const Icon = item.icon
                  const isActive = activeSection === item.id
                  return (
                    <button
                      key={item.id}
                      className={`
                        w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-200
                        ${isActive 
                          ? 'bg-emerald-50 text-emerald-700 font-medium' 
                          : 'text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900'
                        }
                        ${item.disabled ? 'opacity-50 cursor-not-allowed' : 'focus-visible:ring-2 focus-visible:ring-emerald-500'}
                      `}
                      onClick={() => handleSectionClick(item.id, item.disabled)}
                      disabled={item.disabled}
                    >
                      <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-emerald-600' : 'text-neutral-500'}`} />
                      <span className="text-sm">{item.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Bottom Items with separator */}
              <div className="mt-auto px-3">
                <div className="mx-3 mb-3 border-t border-neutral-200"></div>
                <div className="space-y-1">
                  {bottomSidebarItems.map((item) => {
                    const Icon = item.icon
                    const isActive = activeSection === item.id
                    return (
                      <button
                        key={item.id}
                        className={`
                          w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-200
                          ${isActive 
                            ? 'bg-emerald-50 text-emerald-700 font-medium' 
                            : 'text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900'
                          }
                          ${item.disabled ? 'opacity-50 cursor-not-allowed' : 'focus-visible:ring-2 focus-visible:ring-emerald-500'}
                        `}
                        onClick={() => handleSectionClick(item.id, item.disabled)}
                        disabled={item.disabled}
                      >
                        <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-emerald-600' : 'text-neutral-500'}`} />
                        <span className="text-sm">{item.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content - elegant layout */}
        <main className="flex-1 overflow-y-auto min-w-0 bg-neutral-50/30">
          <div className="max-w-4xl mx-auto px-8 py-8">
            <div className="bg-background rounded-xl border border-neutral-200 shadow-sm p-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}