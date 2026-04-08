# EnableOS (BrowserOS)

**AI-Powered Browser Agent for Autonomous Web Automation**

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![LangChain](https://img.shields.io/badge/LangChain-121212?logo=chainlink&logoColor=white)](https://langchain.com/)
[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue.svg)](LICENSE)

EnableOS is an intelligent browser extension that brings autonomous AI agent capabilities directly into your web browser. It features a dual-agent architecture — a **BrowserAgent** for complex multi-step web automation tasks and a lightweight **ChatAgent** for instant Q&A about any page — powered by multi-provider LLM support, MCP tool integration, and a modern React-based sidepanel interface.

---

## Key Features

- **Autonomous Web Automation** — BrowserAgent plans and executes complex multi-step tasks across websites using a planner-executor architecture with up to 50 planning iterations.
- **Instant Page Q&A** — ChatAgent extracts page content and provides direct answers in under 400ms using a two-pass streaming design.
- **Multi-LLM Provider Support** — Seamlessly switch between OpenAI (GPT-4o), Anthropic (Claude), Google (Gemini), and Ollama for local inference.
- **15+ Browser Tools** — Click, type, scroll, navigate, extract, manage tabs, group tabs, and more — all orchestrated by the AI agent.
- **MCP Integration** — Model Context Protocol support for extending agent capabilities with external tools and data sources.
- **Visual Understanding** — Screenshot-based page analysis with Moondream visual models for element identification.
- **Human-in-the-Loop** — Request human input when the agent encounters ambiguous decisions, with configurable timeout.
- **Teach Mode** — Record and replay browser workflows for repeatable automation.
- **Reader View** — Integrated distraction-free reading mode with text-to-speech and accessibility features.
- **Glow Animations** — Visual feedback system with animated glow effects during agent actions.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     EnableOS Extension                       │
├──────────────────┬──────────────────┬───────────────────────┤
│   BrowserAgent   │    ChatAgent     │     Sidepanel UI      │
│  (Complex Tasks) │  (Quick Q&A)     │   (React + Zustand)   │
├──────────────────┴──────────────────┴───────────────────────┤
│                    Tool Manager (15+ tools)                   │
│  Click | Type | Scroll | Navigate | Extract | Tabs | MCP     │
├─────────────────────────────────────────────────────────────┤
│              LLM Provider Layer (LangChain)                  │
│         OpenAI | Anthropic | Google | Ollama                 │
├─────────────────────────────────────────────────────────────┤
│            Background Service Worker (Chrome)                │
│         Message Manager | PubSub | Execution Context         │
└─────────────────────────────────────────────────────────────┘
```

### Dual-Agent Design

| Aspect | BrowserAgent | ChatAgent |
|--------|-------------|-----------|
| **Purpose** | Complex multi-step automation | Quick Q&A about pages |
| **Planning** | Multi-step planner-executor loop | None — direct streaming |
| **Tools** | 15+ specialized browser tools | 3 tools (screenshot, scroll, refresh) |
| **Max Iterations** | 50 planning / 5 executor | 20 turns |
| **Error Recovery** | Re-planning on failure | Simple error message |
| **Latency Target** | Task-dependent | First token < 400ms |

---

## Project Structure

```
EnableOS/
├── EnableOS-agent/                 # Main browser extension
│   ├── src/
│   │   ├── lib/
│   │   │   ├── agent/              # BrowserAgent + ChatAgent
│   │   │   ├── browser/            # BrowserPage, BrowserOSAdapter
│   │   │   ├── llm/                # LangChain provider configuration
│   │   │   ├── tools/              # 15+ browser automation tools
│   │   │   ├── runtime/            # ExecutionContext, MessageManager
│   │   │   ├── pubsub/             # Event system
│   │   │   └── services/           # GlowAnimation, Feedback
│   │   ├── sidepanel/              # React UI for agent interaction
│   │   ├── background.js           # Service worker entry point
│   │   └── evals2/                 # Evaluation framework
│   ├── config/                     # MCP server configs
│   ├── docs/                       # Architecture documentation
│   └── webpack.config.js
├── reader-view/                    # Integrated reader view extension
│   ├── v2/                         # Firefox version
│   └── v3/                         # Chrome Manifest V3 version
```

---

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| **Agent Framework** | LangChain (Core, LangGraph), Zod schema validation |
| **LLM Providers** | OpenAI, Anthropic, Google Generative AI, Ollama |
| **Frontend** | React 18, Zustand, Tailwind CSS, Radix UI |
| **Extension** | Chrome Manifest V3, Webpack, Service Workers |
| **Voice Integration** | Vapi AI client SDK for voice interactions |
| **Testing** | Vitest, Autoevals, Braintrust |
| **Analytics** | PostHog, Firebase |

---

## Getting Started

### Prerequisites
- Node.js 18+
- Chrome or Chromium-based browser

### Installation

```bash
cd EnableOS-agent
npm install
```

### Development

```bash
# Development build with watch mode
npm run dev:watch

# Production build
npm run build

# Run tests
npm test
```

### Loading the Extension

1. Build the extension with `npm run build`
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode**
4. Click **Load unpacked** and select the `dist/` directory

---

## My Contributions

- **ChatAgent Architecture** — Designed and implemented the lightweight two-pass ChatAgent with sub-400ms first-token latency, featuring token-aware page context extraction and smart tab change detection.
- **MCP Tool Integration** — Built the Model Context Protocol tool integration layer, enabling the agent to connect with external data sources and services.
- **Multi-Tab Context Extraction** — Developed the token-budgeted multi-tab content extraction system that efficiently captures page context across selected browser tabs.
- **Feedback Service** — Implemented the feedback collection service for agent action evaluation and quality tracking.
- **Glow Animation System** — Created the visual feedback system with animated glow effects that highlight elements during agent interactions.

---

## License

This project is licensed under the GNU Affero General Public License v3.0 (AGPL-3.0). See the [LICENSE](LICENSE) file for details.
