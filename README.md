# Social Overthinker — Voice Rehearsal Engine

> **Train for the conversations that change your life.**

A real-time AI voice rehearsal engine that simulates high-stakes conversations with lifelike personas and delivers actionable performance feedback. Built with **Next.js**, **Gemini AI**, and the **Web Speech API**.

---

## Features

- **8 Persona Archetypes** — VC Partner, Finance Interviewer, HireVue AI, Networking Contact, Co-Founder, Salary Negotiation, Board Presentation, or Custom
- **4 Difficulty Levels** — Friendly, Neutral, Tough, Brutal
- **Voice-First Interface** — Speak into your mic, get AI responses via voice synthesis
- **Live Transcript** — Real-time scrolling conversation log
- **AI-Powered Analysis** — Post-session scoring across 5 dimensions (Confidence, Clarity, Conviction, Structure, Authenticity)
- **Rewrite Suggestions** — Before/after examples of how to improve your phrasing
- **Hedging Detection** — Identifies filler words and weak language
- **Dark / Light Mode** — Toggle in the nav bar

## Tech Stack

| Layer       | Technology                              |
|-------------|----------------------------------------|
| Frontend    | React / Next.js 14 (App Router)        |
| Styling     | Custom CSS with CSS variables          |
| AI Engine   | Google Gemini 1.5 (Flash + Pro)        |
| Voice Input | Web Speech API (browser-native)        |
| Voice Output| Web Speech Synthesis API               |
| Backend     | Next.js API Routes (Node.js)           |
| Sessions    | In-memory store (swap for Firestore)   |

## Getting Started

### Prerequisites

- Node.js 18+
- A [Google Gemini API key](https://aistudio.google.com/apikey)

### Setup

```bash
# Clone and install
npm install

# Configure your API key
cp .env.local.example .env.local
# Edit .env.local and add your GEMINI_API_KEY

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in **Google Chrome** (required for Web Speech API).

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with AppProvider
│   ├── page.tsx            # Main page composing all panels
│   ├── globals.css         # Complete styling (dark + light themes)
│   └── api/
│       ├── session/        # POST: create session, GET: list sessions
│       │   └── [id]/       # GET: session details
│       ├── respond/        # POST: Gemini AI conversation response
│       └── analyse/        # POST: post-session transcript analysis
├── components/
│   ├── Navbar.tsx           # Logo + badge + theme toggle
│   ├── Hero.tsx             # Landing section
│   ├── StepTracker.tsx      # 4-step progress indicator
│   ├── ScenarioPanel.tsx    # Step 1 — persona + difficulty selection
│   ├── ContextPanel.tsx     # Step 2 — goal, target, CV upload
│   ├── RehearsalPanel.tsx   # Step 3 — live voice conversation
│   ├── ResultsPanel.tsx     # Step 4 — analysis dashboard
│   └── ThemeToggle.tsx      # Dark/light mode switch
├── context/
│   └── AppContext.tsx        # Global state management
├── lib/
│   ├── gemini.ts            # Gemini API wrapper
│   ├── prompts.ts           # System + analysis prompt builders
│   └── session-store.ts     # In-memory session storage
└── types/
    └── index.ts             # TypeScript types + scenario presets
```

## API Endpoints

| Endpoint           | Method | Description                                 |
|--------------------|--------|---------------------------------------------|
| `/api/session`     | POST   | Create new session                          |
| `/api/session`     | GET    | List all sessions                           |
| `/api/session/:id` | GET    | Get session details                         |
| `/api/respond`     | POST   | Generate AI persona response                |
| `/api/analyse`     | POST   | Analyse full transcript, return JSON scores |

## Environment Variables

| Variable        | Required | Description                  |
|-----------------|----------|------------------------------|
| `GEMINI_API_KEY`| Yes      | Google Gemini API key        |

## Browser Requirements

- **Google Chrome** recommended (Web Speech API support)
- Microphone access required for voice input
- Works on desktop and mobile

---

*The highest-leverage moments in life are gated by conversations. We train you before the room.*
