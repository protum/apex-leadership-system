# Apex Leadership System

An AI-powered leadership development platform tailored to the unique requirements and environment of leaders in **Uganda**. Built on the principles of Geoff Smart's books — *Who: The A Method for Hiring*, *Power Score* — and *The CEO Next Door* (Botelho & Powell).

## Overview

Apex combines evidence-based leadership frameworks with **Google Gemini AI** to help executives hire better, plan strategically, and assess themselves honestly.

## Features

- **Dashboard** — at-a-glance view of your leadership progress and KPIs
- **Hiring Hub** — AI-generated interview questions and structured hiring tools based on the A Method
- **Priorities Planner** — AI-assisted brainstorming of guiding priorities (the *P* in Power Score)
- **Financials Hub** — AI-powered financial analysis for data-driven decisions
- **Relationship Builder** — map and manage key stakeholders (the *R* in Power Score)
- **CEO Self-Assessment** — structured self-evaluation based on the 4 CEO behaviors: Decisiveness, Reliability, Bold Adaptation, Engaging for Impact
- **KPI Tracker** — monitor the metrics that matter
- **Coaching Corner** — contextual leadership guidance
- **Gamification** — XP levels and achievements (Team Architect, Focused Strategist, Master Connector, Insightful Leader, Data-Driven Leader) to build consistent leadership habits

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 6** — build tooling and dev server
- **Google Gemini** (`@google/genai`) — powers all AI features
- Code-splitting via lazy-loaded page components

## Getting Started

**Prerequisites:** Node.js 18+ and a [Gemini API key](https://aistudio.google.com/apikey)

```sh
# Clone the repository
git clone https://github.com/protum/apex-leadership-system.git
cd apex-leadership-system

# Install dependencies
npm install

# Create .env.local and add your Gemini API key
echo "GEMINI_API_KEY=your_api_key_here" > .env.local

# Start the development server
npm run dev
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build |

## Project Structure

```
├── App.tsx              # Root component with page routing
├── components/          # Page components (Dashboard, HiringHub, …) and shared UI
├── context/             # Gamification state (XP, levels, achievements)
├── services/            # Gemini AI integration (geminiService.ts)
├── constants.tsx        # Icons, level thresholds, achievement definitions
└── types.ts             # Shared TypeScript types
```

## Framework References

1. **Who: The A Method for Hiring** — Geoff Smart & Randy Street
2. **Power Score** — Geoff Smart & Randy Street
3. **The CEO Next Door** — Elena L. Botelho & Kim R. Powell
