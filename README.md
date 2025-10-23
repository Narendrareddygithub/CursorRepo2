# AgentBox (MVP scaffold)

This repo contains a scaffold based on the PRD for AgentBox: a web-first self-evolving AI agent sandbox with meta-tooling.

## Structure

- `frontend/`: React + Vite + Tailwind app (pages: Landing, App shell, Sandbox, Tools, Settings)
- `supabase/functions/`: Edge Functions stubs (`create-sandbox`, `execute-task`, `create-tool`, `load-tool-library`) and shared helpers
- `supabase/migrations/`: SQL schema for tools, tool_versions, sandboxes, tasks, logs
- `agentbox/`: Python templates and tool creator code for the meta-tooling

## Getting Started

1. Frontend

```bash
cd frontend
npm install
npm run dev
```

2. Supabase
- Create project in Supabase; run SQL in `supabase/migrations/0001_init.sql`.
- Deploy Edge Functions or run locally with Supabase CLI.

3. Env vars

Create `frontend/.env.local`:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_gemini_key
VITE_E2B_API_KEY=your_e2b_key
```

## Notes
- Edge Functions are placeholders; wire them to Supabase DB and E2B/Gemini in later steps.
- Python meta-tooling writes tools to `/agentbox/tools` as per PRD.
