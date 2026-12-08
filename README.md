# INTERBRIDGE — AI-Powered Industry Readiness Ecosystem

INTERBRIDGE is the intelligence layer between education and employment, connecting engineering students, colleges, and industry hiring teams through role-calibrated competency diagnostics, personalised 5-phase career roadmaps, and adaptive AI mock interviews.

## Features Implemented

1. **9 Complete Student Experience Screens** (faithful to the approved Stitch design system):
   - **Landing Page** (`/`)
   - **Student Onboarding** (`/onboarding`)
   - **Career Domain Explorer** (`/domain-explorer`) — 5 branches (`EEE`, `CSE`, `Aerospace`, `Mechanical`, `Civil`), multi-domain selection, and target job role fit scoring
   - **Student Dashboard** (`/dashboard`) — live readiness ring, competency overview, strengths/weaknesses, assessment history, recommended courses, and upcoming milestones
   - **Assessment Centre** (`/assessments`) — 8 diagnostic modules, timed test runner, Question Navigator, deterministic grading, explanations, and retakes
   - **Skill Gap Analysis** (`/skill-gap`) — Recharts proficiency radar, priority skill gaps, AI gap explanation, and 3-tier evidence table (`Claimed`, `Assessed`, `Practically Demonstrated`)
   - **Course Recommendations** (`/courses`) — curated seed catalogue matched to skill gaps with progress tracking
   - **Personal Career Roadmap** (`/roadmap`) — 5-phase milestone timeline with interactive status tracking
   - **AI Mock Interview** (`/mock-interview`) — adaptive technical interviewer with text + voice input and live 3-axis rubric feedback
2. **College & Industry Demo Portals**:
   - **College Portal** (`/college`) — department readiness chart and competency heatmap *(simulated demo data)*
   - **Industry Portal** (`/industry`) — custom role benchmark builder, practical challenge publisher, and candidate matching *(simulated demo data)*

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

### Environment Variables (`.env`)

- `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` — Optional. When omitted, the app runs in **Local Demo Mode** with `localStorage` persistence.
- `GEMINI_API_KEY` — Server-side only (used by `api/geminiHandler.ts` via Vite dev middleware or serverless `/api/gemini`). When omitted, a clearly labelled **Fallback Mode** provides deterministic interview and diagnostic responses.

### Supabase Database Setup

1. Create a Supabase project.
2. Run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) in the Supabase SQL Editor to create all tables and Row-Level Security (RLS) policies.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env`.

## Verification

```bash
npm test
npm run build
```
