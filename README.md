# EnableOS

**An accessibility-focused fork of the BrowserOS agent, adding hands-free voice control**

[![Fork of BrowserOS](https://img.shields.io/badge/fork%20of-browseros--ai%2FBrowserOS-6e5494?logo=github)](https://github.com/browseros-ai/BrowserOS)
[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![LangChain](https://img.shields.io/badge/LangChain-121212?logo=chainlink&logoColor=white)](https://langchain.com/)

> ## Derived from BrowserOS — attribution and license
>
> **EnableOS is a derivative work, not an original project.** It is built on the agent extension from **[BrowserOS](https://github.com/browseros-ai/BrowserOS)**, the open-source agentic browser (13.7k stars), which is licensed under the **[GNU Affero General Public License v3.0](LICENSE)**.
>
> | | |
> |---|---|
> | **Upstream project** | [browseros-ai/BrowserOS](https://github.com/browseros-ai/BrowserOS) |
> | **Upstream license** | AGPL-3.0 ([`LICENSE`](LICENSE)) |
> | **Copyright** | BrowserOS contributors |
> | **Code copied** | `EnableOS-agent/` — 404 files, of which **316 are byte-identical to upstream** |
> | **Copied from** | the BrowserOS agent extension repo as of ~2025-10-24, closest surviving public snapshot [`felarof99/agent@ed75ba9`](https://github.com/felarof99/agent/commit/ed75ba91b66971f234adecd79072302de6d3de04) (2025-10-23) |
> | **Modified by EnableOS since** | 2025-10-26 |
>
> `reader-view/` is a second vendored project: a modified copy of **[rNeomy/reader-view](https://github.com/rNeomy/reader-view)** (MPL-2.0). See [`reader-view/NOTICE`](reader-view/NOTICE).
>
> As a work derived from AGPL-3.0 software, **EnableOS is itself AGPL-3.0**, and anyone who interacts with a modified version over a network must be able to obtain its source. See [Changes from upstream](#changes-from-upstream) for the statement of modifications that AGPL-3.0 §5(a) requires.
>
> *A note on why the upstream repo link is indirect: the BrowserOS agent extension originally lived in its own GitHub repository (id `1022178877`), which BrowserOS has since deleted; `browseros-ai/BrowserOS-agent` today is a different, later project that reused the name. `felarof99/agent` is a full-history mirror by the BrowserOS founder and is the closest reachable snapshot. The `repoId` recorded in `EnableOS-agent/signatures/version1/cla.json` is what identifies the original.*

---

## What EnableOS adds

BrowserOS gives you an AI agent that can drive the browser. EnableOS adapts that agent for users who cannot comfortably use a mouse and keyboard:

- **Hands-free voice control** — a [Vapi](https://vapi.ai/)-powered voice session, launched from the sidepanel, that turns speech into agent instructions and streams transcripts back into the chat history. This is the substantive new feature; see [`src/sidepanel/hooks/useVapiVoiceAgent.ts`](EnableOS-agent/src/sidepanel/hooks/useVapiVoiceAgent.ts) and [`public/vapi-call.js`](EnableOS-agent/public/vapi-call.js).
- **Accessibility-first design system** — a 510-line token set (`src/styles/design-system.css`) plus a reworked Tailwind theme, chosen for contrast and larger, clearly-focused controls (`ring-2 ring-emerald-500 ring-offset-2` on interactive elements).
- **Reworked onboarding** — feature cards and copy that pitch voice control and eye tracking rather than upstream's shopping-automation demos.
- **Simplified sidepanel** — the provider dropdown moves out of the header into a settings modal, leaving a calmer surface with fewer controls in the primary path.
- **A bundled Reader View** — a trimmed, retimed copy of the Reader View extension for distraction-free reading with text-to-speech.
- **More new-tab search providers** — DuckDuckGo AI and Perplexity, with faster provider-ready timeouts.

Everything else below — the dual-agent architecture, the tool set, Teach Mode, MCP integration — **is BrowserOS's work**, described here because EnableOS ships it.

---

## Inherited from BrowserOS

These are upstream features, carried unmodified. They are listed so you know what the extension does, not as EnableOS contributions.

- **Autonomous Web Automation** — BrowserAgent plans and executes complex multi-step tasks across websites using a planner-executor architecture with up to 50 planning iterations.
- **Instant Page Q&A** — ChatAgent extracts page content and provides direct answers in under 400ms using a two-pass streaming design.
- **Multi-LLM Provider Support** — Seamlessly switch between OpenAI (GPT-4o), Anthropic (Claude), Google (Gemini), and Ollama for local inference.
- **15+ Browser Tools** — Click, type, scroll, navigate, extract, manage tabs, group tabs, and more — all orchestrated by the AI agent.
- **MCP Integration** — Model Context Protocol support for extending agent capabilities with external tools and data sources.
- **Visual Understanding** — Screenshot-based page analysis with Moondream visual models for element identification.
- **Human-in-the-Loop** — Request human input when the agent encounters ambiguous decisions, with configurable timeout.
- **Teach Mode** — Record and replay browser workflows for repeatable automation.
- **Glow Animations** — Visual feedback system with animated glow effects during agent actions. (EnableOS changed only the colour.)

---

## Architecture

Everything below the voice layer is BrowserOS's architecture, carried unchanged. EnableOS's additions sit at the top, in the sidepanel and in a separate voice popup.

```
┌─────────────────────────────────────────────────────────────┐
│  Voice Call Popup (Vapi Web SDK)              [EnableOS]    │
│  speech in  ->  agent task  ->  transcripts back to chat    │
└──────────────────────────┬──────────────────────────────────┘
                           │ window.open / postMessage
┌──────────────────────────▼──────────────────────────────────┐
│                     EnableOS Extension                       │
├──────────────────┬──────────────────┬───────────────────────┤
│   BrowserAgent   │    ChatAgent     │     Sidepanel UI      │
│  (Complex Tasks) │  (Quick Q&A)     │   (React + Zustand)   │
│    [BrowserOS]   │   [BrowserOS]    │  [EnableOS reskin]    │
├──────────────────┴──────────────────┴───────────────────────┤
│                    Tool Manager (15+ tools)     [BrowserOS] │
│  Click | Type | Scroll | Navigate | Extract | Tabs | MCP     │
├─────────────────────────────────────────────────────────────┤
│              LLM Provider Layer (LangChain)     [BrowserOS] │
│         OpenAI | Anthropic | Google | Ollama                 │
├─────────────────────────────────────────────────────────────┤
│            Background Service Worker (Chrome)   [BrowserOS] │
│         Message Manager | PubSub | Execution Context         │
└─────────────────────────────────────────────────────────────┘
```

### Dual-Agent Design (BrowserOS)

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

Legend: **[upstream]** = BrowserOS code, unchanged · **[modified]** = upstream code EnableOS edited · **[new]** = written for EnableOS · **[vendored]** = a separate third-party project.

```
EnableOS/
├── EnableOS-agent/                 # BrowserOS agent extension (AGPL-3.0)
│   ├── src/
│   │   ├── lib/
│   │   │   ├── agent/              # [upstream] BrowserAgent, ChatAgent,
│   │   │   │                       #   TeachAgent, LocalAgent, WebSocketAgent
│   │   │   ├── browser/            # [upstream] BrowserPage, adapters
│   │   │   │                       #   (1 line changed: cursor colour)
│   │   │   ├── llm/                # [upstream] LangChain provider config
│   │   │   ├── tools/              # [upstream] the browser tool set
│   │   │   ├── mcp/                # [upstream] Klavis MCP integration
│   │   │   ├── teach-mode/         # [upstream] record & replay
│   │   │   ├── runtime/            # [modified] ExecutionContext
│   │   │   │                       #   (1 line: websocket event-gap timeout)
│   │   │   ├── pubsub/             # [upstream] Event system
│   │   │   └── services/           # [upstream] GlowAnimation, Feedback,
│   │   │                           #   TeachMode, PlanGenerator
│   │   ├── sidepanel/              # [modified] voice controls, settings
│   │   │                           #   modal, reskin
│   │   ├── onboarding/             # [modified/new] accessibility onboarding
│   │   ├── newtab/                 # [modified] extra search providers
│   │   ├── styles/                 # [new] design-system.css
│   │   ├── background/             # [upstream] Service worker
│   │   └── evals2/                 # [upstream] Evaluation framework
│   ├── public/vapi-call.{html,js}  # [new] voice-call popup
│   ├── docs/                       # [upstream] BrowserOS design docs
│   ├── CLA.md, CONTRIBUTING.md,    # [upstream] BrowserOS project files;
│   │   .github/, signatures/       #   they refer to BrowserOS, not EnableOS
│   └── LICENSE                     # [upstream] AGPL-3.0
├── reader-view/                    # [vendored] rNeomy/reader-view (MPL-2.0)
│   ├── NOTICE                      #   attribution + list of local changes
│   ├── v2/                         # Firefox version
│   └── v3/                         # Chrome Manifest V3 version
└── LICENSE                         # AGPL-3.0, inherited from BrowserOS
```

---

## Changes from upstream

This section is the statement of modifications required by AGPL-3.0 §5(a). It was produced by diffing `EnableOS-agent/` against the closest surviving upstream snapshot, [`felarof99/agent@ed75ba9`](https://github.com/felarof99/agent/commit/ed75ba91b66971f234adecd79072302de6d3de04) (2025-10-23).

**Summary:** of 404 files, **316 are byte-identical to upstream**, 75 differ, 3 are renames, and **10 are new**. No upstream file was deleted. Roughly half the differing files change only a brand string.

**The agent core is untouched.** `src/lib/agent/`, `src/lib/tools/`, `src/lib/teach-mode/`, `src/lib/execution/`, `src/lib/llm/`, `src/lib/mcp/`, `src/lib/pubsub/`, `src/lib/services/`, `src/lib/types/`, `src/lib/utils/`, all of `src/background/`, all of `src/evals2/` and all of `docs/` are byte-identical to BrowserOS. Exactly 2 of 105 `src/lib` files differ, and both are one-line colour or timeout changes.

### Added (new files)

| File | Lines | What it does |
|---|---|---|
| `public/vapi-call.html` / `public/vapi-call.js` | 190 / 149 | Standalone popup page hosting the Vapi Web SDK voice call |
| `src/sidepanel/hooks/useVapiVoiceAgent.ts` | 166 | Orchestrates a Vapi voice session and pushes user/assistant transcripts into `chatStore` as chat messages |
| `src/styles/design-system.css` | 510 | Emerald + neutral accessibility design tokens |
| `src/onboarding/components/features/Feature{AgentMode,ChatMode,QuickSearch,SplitView,TeachMode}.tsx` | ~125 each | Onboarding feature cards |
| `src/onboarding/components/ui/NavigationControls.tsx` | 112 | Shared onboarding next/back control |

### Modified

**Voice control (the substantive functional change)**
- `src/sidepanel/components/ChatInput.tsx` (+185 / −66) — mic, mute and hang-up buttons that open the `vapi-call.html` popup and poll `popup.closed` to reset state.
- `webpack.config.js` (+5 / −2) — injects the Vapi config via `DefinePlugin`; copies `vapi-call.{html,js}` into `dist`.
- `manifest.json` (+7 / −1) — CSP gains `frame-src` for YouTube; `web_accessible_resources` for the two Vapi files.
- `package.json` (+3) — adds `@vapi-ai/web`, `@vapi-ai/client-sdk-react`, `@browserbasehq/stagehand`.
- `src/config.ts` (+8) — adds `VAPI_PUBLIC_KEY` and `VAPI_ASSISTANT_ID`.

**Accessibility and visual rework**
- `tailwind.config.js` (+75 / −7) — emerald + neutral palettes, `Instrument Serif` headings, custom typography/spacing/shadow/ring scales.
- `src/sidepanel/components/Chat.tsx` (+59 / −29) and `components/ui/button.tsx` (+11 / −10) — larger focus rings, restyled error state.
- `src/content/glow-animation.ts` — page glow recoloured from orange to green, opacity 0.6 → 0.85.
- `src/lib/browser/BrowserPage.ts` — injected cursor arrow recoloured.
- Four HTML entry points add an `Instrument Serif` Google Fonts link; 7 `assets/` files replaced with EnableOS branding.

**Sidepanel simplification**
- `src/sidepanel/components/Header.tsx` (+30 / −196) — removes the "star BrowserOS on GitHub" button and the LLM-provider dropdown; centres an EnableOS wordmark.
- `src/sidepanel/components/SettingsModal.tsx` (+105 / −3) — re-adds the provider picker that Header lost, with an "+ Add Provider" entry.
- `src/sidepanel/components/MessageList.tsx` (+7 / −68) — reduces the upstream tagline, logo and example-prompt grid to a plain empty state.

**Onboarding and new tab**
- `src/onboarding/components/StepThree.tsx` (+75 / −133) — replaces upstream's shopping-automation demos with voice-control and eye-tracking pitches.
- `src/newtab/stores/providerStore.ts` (+76 / −16) — adds DuckDuckGo AI and Perplexity; switches ChatGPT/Google from type-and-submit automation to `?q=%s` URL patterns; cuts provider-ready timeout 8000 → 3000 ms and post-load delay 400 → 200 ms.

**Timeouts**
- `src/lib/runtime/ExecutionContext.ts` — `WS_AGENT_CONFIG.eventGapTimeout` 60 000 → 180 000 ms.

### Renamed (content unchanged)
- `public/browseros_first_run.html` → `public/OLDbrowseros_first_run.html`
- `public/nxtscape_first_run.html` → `public/OLDnxtscape_first_run.html`
- `assets/product_logo_name_22_white.png` → `assets/product_logo_name_22_white`

### Removed
Nothing.

### Known caveats
- The copy point is 1–3 days later than `ed75ba9`: `signatures/version1/cla.json` carries two upstream entries dated 2025-10-24. Because the original upstream repository was deleted, those intervening commits are unrecoverable, so a handful of files counted as "modified" may in fact be unmodified upstream code from a slightly later commit.
- `EnableOS-agent/manifest.json` still carries upstream's extension `key` and an `update_url` pointing at `cdn.browseros.com`. A build installed from this repo would try to auto-update from BrowserOS's channel.
- `EnableOS-agent/CONTRIBUTING.md` is upstream's guide and contains a checked-in LiteLLM API key; it should be removed and rotated.
- `src/config.ts` commits default Vapi credentials rather than reading them from the environment.

---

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

Verified against the upstream diff — every item below is something this fork actually changed. See [Changes from upstream](#changes-from-upstream) for the full statement.

- **Voice-controlled browsing** — Integrated the Vapi Web SDK end to end: a standalone call popup (`public/vapi-call.{html,js}`), the `useVapiVoiceAgent` hook that runs the session and feeds user and assistant transcripts into the existing chat store as messages, the mic/mute/hang-up controls in `ChatInput`, and the CSP, `web_accessible_resources` and webpack wiring needed to ship it inside a Manifest V3 extension.
- **Accessibility design system** — A 510-line design-token stylesheet plus a rebuilt Tailwind theme, applied across the sidepanel for contrast and consistently visible focus rings on interactive controls.
- **Reduced-complexity sidepanel** — Moved the LLM-provider picker out of the header into a settings modal and cut the header down by ~170 lines, keeping the primary surface to the controls a voice or switch user needs.
- **Accessibility-oriented onboarding** — Replaced upstream's automation demos with voice-control and eye-tracking framing, and built the reusable feature-card and navigation components behind it.
- **New-tab provider expansion** — Added DuckDuckGo AI and Perplexity, and moved ChatGPT and Google from brittle type-and-submit automation to direct `?q=%s` URL patterns, which also let the ready-timeout drop from 8s to 3s.
- **Bundled an adapted Reader View** — Vendored and trimmed the Reader View extension for distraction-free reading with text-to-speech; changes itemised in [`reader-view/NOTICE`](reader-view/NOTICE).

Previous versions of this README also claimed the ChatAgent architecture, MCP tool integration, multi-tab context extraction, the feedback service and the glow-animation system. **Those are BrowserOS's work, not this fork's** — all of those files are byte-identical to upstream, apart from a one-line colour change to the glow animation. The claims have been removed.

---

## License

**GNU Affero General Public License v3.0 (AGPL-3.0)** — see [`LICENSE`](LICENSE).

This is inherited, not chosen: EnableOS is a derivative work of [BrowserOS](https://github.com/browseros-ai/BrowserOS), which is AGPL-3.0, so this fork and any further derivative of it must also be AGPL-3.0. In practice that means:

- **Keep the notices.** The upstream copyright and this license text must travel with any copy.
- **State your changes.** Modified versions must carry prominent notices of modification and their dates — that is what [Changes from upstream](#changes-from-upstream) is for. Update it if you change more.
- **Share the source, including over a network.** AGPL-3.0 §13: if you let users interact with a modified version remotely, you must offer them its complete corresponding source.

Third-party components under different licenses:

| Path | Project | License |
|---|---|---|
| `EnableOS-agent/` | [BrowserOS](https://github.com/browseros-ai/BrowserOS) agent extension | AGPL-3.0 |
| `reader-view/` | [rNeomy/reader-view](https://github.com/rNeomy/reader-view) | MPL-2.0 ([`reader-view/LICENSE`](reader-view/LICENSE), [`NOTICE`](reader-view/NOTICE)) |
| `reader-view/v3/data/reader/libs/` | Mozilla Readability, Prism.js, html2canvas and others bundled by upstream Reader View | Apache-2.0 / MIT |

Note: `EnableOS-agent/package.json` declares `"license": "MIT"`. That field is upstream BrowserOS's own and contradicts the AGPL-3.0 `LICENSE` file it ships alongside. The `LICENSE` file governs.
