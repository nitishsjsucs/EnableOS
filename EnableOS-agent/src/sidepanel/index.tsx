import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './App'
import { initializeMetrics } from '@/lib/utils/Posthog'
import Vapi from '@vapi-ai/web'
import { VAPI_PUBLIC_KEY } from '@/config'

initializeMetrics()

// Initialize Vapi Web SDK and expose globally for hooks/UI if not present
if (!('Vapi' in window) && VAPI_PUBLIC_KEY) {
  try {
    const vapi = new Vapi(VAPI_PUBLIC_KEY)
    ;(window as any).Vapi = vapi
  } catch (e) {
    console.warn('Failed to initialize Vapi SDK', e)
  }
}

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
)

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
) 
