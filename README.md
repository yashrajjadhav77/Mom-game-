# Mom AI: The Excuse Trap

A polished, AI-powered conversational survival game disguised as a mobile messaging app. Answer, explain, negotiate, or lie your way through interrogations with an AI-controlled "Mom" — but she remembers everything, and contradictions cost you hearts.

**Created by Yashraj Jadhav.**

> **Can you survive Mom?**

---

## ⚠️ Before you do anything: get a fresh API key

This project needs a Google Gemini API key. **If you ever pasted a key into a chat, email, or anywhere public, treat it as burned** — revoke it at [Google AI Studio](https://aistudio.google.com/app/apikey) and generate a new one. Never commit a real key to git or share it in plaintext anywhere.

---

## Project structure

```
mom-ai-game/
├── src/                    # Frontend (React + TypeScript + Vite)
│   ├── components/         # All UI screens & chat components
│   ├── game/                # Level data, save system, AI client, scoring, sound
│   ├── hooks/               # useGameState — the central game state machine
│   ├── types/                # Shared TypeScript types
│   └── styles/               # Tailwind entry
├── server/                  # Backend (Express)
│   ├── index.js               # Server entry
│   └── routes/momTurn.js      # THE ONLY place the API key is used
├── .env.example              # Copy to .env and fill in your key
└── package.json
```

The frontend **never** talks to Gemini directly. It calls `/api/mom-turn` on our own backend, which holds the key server-side and forwards a structured prompt. This satisfies the "never expose the API key in frontend JavaScript" requirement.

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add your API key

```bash
cp .env.example .env
```

Open `.env` and set:

```
GEMINI_API_KEY=your_actual_key_here
```

### 3. Run both frontend and backend together

```bash
npm run dev:all
```

This starts:
- Vite dev server on `http://localhost:5173` (the game itself)
- Express backend on `http://localhost:8787` (proxied automatically via `/api/*`)

Open `http://localhost:5173` and play.

If `concurrently` isn't available for some reason, run them in two terminals instead:

```bash
npm run dev          # terminal 1 — frontend
npm run dev:server   # terminal 2 — backend
```

---

## How the game works

- **Hearts (3 max):** lost only when the AI decides a response deserves it (major contradiction, impossible excuse, getting caught). A `⚠️ Mom doesn't believe you...` warning always shows first. Hearts regenerate 1 every 30 real-world minutes, tracked via timestamps in save data — closing the tab doesn't reset the timer.
- **Suspicion (0–100):** a hidden meter sent to the AI every turn along with full conversation history and a running list of "facts" the AI has flagged as worth remembering. High suspicion pushes Mom into a sharper "investigation mode" — this is instructed in the backend prompt, not hardcoded logic.
- **Memory:** every player message and every AI-flagged fact is included in the prompt sent to Gemini each turn, so Mom can reference something said many turns ago.
- **Free-text input:** there's no multiple choice. The player types anything — truth, excuse, lie, negotiation, distraction — and the AI evaluates it in context.
- **Difficulty:** EASY / NORMAL / HARD / NIGHTMARE change how aggressively the backend prompt instructs Mom to cross-reference statements and hunt contradictions (set in Settings, stored in save data).
- **Levels:** 7 levels are defined in `src/game/levels.ts`, each just a title/briefing/objective — the actual dialogue is fully AI-generated per playthrough, so no two runs are identical. Level 1 ("The Zero Marks") is the fully playable, polished first target; Levels 2–7 use the same engine and are ready to play, just add more content/tuning to `levels.ts` as you iterate.
- **Scoring:** computed from hearts remaining, final suspicion, best "clean" streak, and turn efficiency, with a penalty per contradiction caught — lying isn't automatically rewarded (see `src/game/scoring.ts`).
- **Save system:** everything (unlocked levels, best scores, hearts, regen timer, settings) is stored in `localStorage` via `src/game/saveSystem.ts`. The functions there are the only thing you'd need to rewrite to swap in a real database later — nothing else in the app touches storage directly.

---

## Adding a new level

1. Add an entry to the `LEVELS` array in `src/game/levels.ts` (title, briefing, opening line, objective, unlock requirement).
2. That's it — the chat engine, AI prompt builder, memory system, and scoring all work off that same array automatically.

---

## Tech stack

- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS
- **Backend:** Node.js + Express
- **AI:** Google Gemini (`gemini-2.0-flash`) via `@google/generative-ai`, called only from the backend
- **Storage:** `localStorage` (structured so a database can be swapped in later)
- **Sound:** synthesized in-browser via Web Audio API — no binary audio assets needed for v1

---

## Notes on the AI prompt design (`server/routes/momTurn.js`)

Each turn, the backend sends Gemini:
- The scenario objective for the current level
- The difficulty tuning text
- The full conversation transcript so far
- The running list of remembered facts
- Current suspicion and hearts

...and requires a strict JSON response (`message`, `suspicionChange`, `heartLost`, `reason`, `newFact`, `emotion`, `objectiveProgressed`, `levelComplete`) which the frontend renders and animates. The system prompt explicitly forbids random heart loss and instructs Mom to only ask questions that logically follow from the conversation, per the original spec.
