# AgentBox (MVP)

Self-evolving AI agent sandbox (web-first) with meta-tooling: give the agent one tool that can create any tool. This MVP scaffolds the frontend, Supabase Edge Functions, DB schema, and a minimal agent kernel.

## Tech Stack
- React 18 + TypeScript + Vite + Tailwind
- Supabase: Auth/DB/Storage/Realtime + Edge Functions (Deno)
- E2B (planned) for cloud sandboxes
- Google Gemini 2.x Flash (planned) for reasoning + tool creation

## Quick Start

1) Install deps
```bash
npm install
```

2) Env vars (copy and fill)
```bash
cp .env.local.example .env.local
```
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project
- `VITE_GEMINI_API_KEY` and `VITE_E2B_API_KEY` for later integration

3) Supabase setup
- Create project at supabase.com
- Apply migrations in `supabase/migrations` (via SQL editor or CLI):
  - Ensure `pgcrypto` extension is enabled
  - Run `0001_init.sql`

4) Dev server
```bash
npm run dev
```
Open http://localhost:5173

## Project Structure
```
src/
  components/
  hooks/
  lib/
  pages/
supabase/
  functions/
    create-sandbox/
    execute-task/
    create-tool/
    load-tool-library/
    _shared/
  migrations/
agent/
  agent_kernel.py
  tool_templates.py
```

## Current Functionality
- Create Sandbox: mocked endpoint returns a sandbox id
- Execute Task: stubbed analyzer; if scraping detected, ensures `web_scraper` tool exists in DB
- Create Tool: validates code contains `TOOL_SPEC` and function with tool name, then saves to DB
- Load Tool Library: fetch top tools by usage
- Frontend: simple 3-pane UI with task input, terminal/logs, tool activity; tools page lists tools

## Next Steps (per PRD)
- Integrate Gemini API for real function calling and planning
- Integrate E2B SDK for real sandboxes and execution streaming
- Persist tools to Storage and implement dynamic loading/execution inside sandbox
- Realtime logs via Supabase Realtime channels
- Auth + guest mode gating and RLS policies

## Notes
- Edge Functions use service role keys server-side; never expose service keys to client
- Python agent kernel is illustrative; production execution should run inside isolated sandbox (E2B)

## Scripts
- `npm run dev`: Vite dev server
- `npm run build`: Type-check and build
- `npm run preview`: Preview the production build
