# AgentBox - Self-Evolving AI Agent Sandbox

> **Revolutionary Meta-Tooling**: Give your AI agent ONE tool that can create ANY tool. Watch it build its own capabilities and become smarter over time.

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?logo=typescript)

## 🌟 What is AgentBox?

AgentBox is a **web-first AI agent sandbox** that enables agents to **autonomously create their own tools** and execute any computer-based task. Unlike traditional AI agents with pre-defined tool sets, AgentBox agents use a **meta-tooling capability** - a single powerful tool that enables them to dynamically create, save, and reuse custom tools for future tasks.

### Key Features

✨ **Meta-Tooling First** - Agent starts with ONE tool (`tool_creator`) that can generate any tool needed
🔄 **Self-Evolving** - Tool library grows with each task, agent becomes more capable over time  
💰 **Zero Cost LLM** - Powered by Google Gemini 2.0 Flash free tier
🔒 **Sandboxed Execution** - Safe isolated environments via E2B Cloud Sandboxes
🎨 **Modern Web UI** - Beautiful 3-panel interface built with React + Tailwind + Shadcn UI
💾 **Persistent Memory** - Tools and history saved across sessions with Supabase

## 🚀 Quick Start

### Prerequisites

- Node.js 20+ and npm/pnpm
- [Google AI Studio API Key](https://aistudio.google.com/app/apikey) (free)
- [E2B API Key](https://e2b.dev/docs) (free $100 credits)
- [Supabase Account](https://supabase.com) (free tier)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/agentbox.git
   cd agentbox
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   ```bash
   # Create a new Supabase project at https://supabase.com
   # Run the migration SQL from supabase/migrations/001_initial_schema.sql
   ```

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_GEMINI_API_KEY=your_gemini_api_key
   VITE_E2B_API_KEY=your_e2b_api_key
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

## 📖 How It Works

### The Meta-Tooling Pattern

```
┌─────────────────────────────────────────────────────────────┐
│  User: "Scrape product prices from Amazon and save to CSV"  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
          ┌──────────────────────────────┐
          │   Agent Analyzes Task        │
          │   "I need a web scraper"     │
          └──────────────┬───────────────┘
                         │
                         ▼
          ┌──────────────────────────────┐
          │   Calls tool_creator         │
          │   Generates web_scraper.py   │
          └──────────────┬───────────────┘
                         │
                         ▼
          ┌──────────────────────────────┐
          │   Saves to Tool Library      │
          │   Executes Task             │
          └──────────────┬───────────────┘
                         │
                         ▼
          ┌──────────────────────────────┐
          │   Next Task Reuses Tool      │
          │   Faster Execution!         │
          └──────────────────────────────┘
```

### Tech Stack

**Frontend:**
- ⚛️ React 18 + TypeScript
- ⚡ Vite (fast dev server & HMR)
- 🎨 Tailwind CSS + Shadcn UI
- 🔄 TanStack Query (server state)
- 🗃️ Zustand (client state)

**Backend:**
- 🐘 Supabase (PostgreSQL + Auth + Storage + Realtime)
- 🤖 Google Gemini 2.0 Flash (LLM with function calling)
- 🔧 E2B Cloud Sandboxes (code execution)

**Deployment:**
- 🚀 Vercel (frontend hosting)
- ☁️ Supabase Cloud (backend)

## 🎯 Core Architecture

### Database Schema

```sql
users (Supabase Auth)
├── sandboxes (E2B cloud environments)
│   └── tasks (user-assigned jobs)
│       └── logs (execution events)
└── tools (agent-created tools)
    └── tool_versions (history tracking)
```

### Agent Orchestration (ReAct Pattern)

```python
while not task_complete:
    # Reason: What do I need?
    thought = agent.analyze(task, tool_library)
    
    # Act: Create or use tool
    if tool_needed not in tool_library:
        tool = agent.create_tool(tool_needed)
        tool_library.save(tool)
    
    # Observe: Execute and review
    result = agent.execute_tool(tool_needed, params)
    task_complete = agent.evaluate(result)
```

## 📱 Features Walkthrough

### 1. Landing Page
- Hero section explaining meta-tooling concept
- Feature cards highlighting key benefits
- "How It Works" step-by-step guide
- CTA buttons to sign up or sign in

### 2. Dashboard
- Active sandboxes overview
- Recent tasks history
- Quick actions to create new sandbox
- Task statistics (status, tools created)

### 3. Sandbox Interface (3-Panel Layout)

**Left Panel (30%):**
- Task input textarea
- Start/Stop buttons
- Agent thinking messages (real-time)

**Center Panel (50%):**
- Terminal view (command output)
- Files tab (generated files)
- Full-screen toggle

**Right Panel (20%):**
- Status indicators
- Tool creation notifications
- Event logs (filterable)

### 4. Tool Library
- Grid view of all created tools
- Search by name/description
- View tool code
- Export as Python file
- Delete tools
- Usage statistics

### 5. Settings
- API key management
- Account information
- Free tier usage tracking

## 🛠️ Development Guide

### Project Structure

```
agentbox/
├── src/
│   ├── components/
│   │   ├── ui/           # Shadcn UI components
│   │   └── ...           # App-specific components
│   ├── lib/
│   │   ├── supabase.ts   # Supabase client & API
│   │   ├── gemini.ts     # Gemini integration
│   │   ├── agent.ts      # Agent orchestration
│   │   ├── store.ts      # Zustand stores
│   │   ├── types.ts      # TypeScript types
│   │   └── utils.ts      # Utility functions
│   ├── pages/
│   │   ├── Landing.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Sandbox.tsx
│   │   ├── Tools.tsx
│   │   ├── Settings.tsx
│   │   └── auth/
│   │       ├── Login.tsx
│   │       └── Signup.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── public/
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

### Key Files

#### `src/lib/gemini.ts`
Handles Gemini API integration with function calling for `tool_creator`. Implements system prompt for meta-tooling and ReAct pattern.

#### `src/lib/agent.ts`
Core agent orchestration with:
- Task execution loop
- Tool creation workflow
- Error handling & recovery
- Context management

#### `src/lib/supabase.ts`
Database operations:
- Tool library CRUD
- Task management
- Sandbox lifecycle
- Real-time log streaming

### Adding New Features

1. **Create a new tool type**: Add to `tool_creator` function definition in `gemini.ts`
2. **Add UI component**: Follow Shadcn UI patterns in `components/ui/`
3. **Database changes**: Create new migration in `supabase/migrations/`
4. **Update types**: Add TypeScript types to `lib/types.ts`

## 🔒 Security

- **Sandboxed Execution**: All agent code runs in isolated E2B containers
- **Row Level Security**: Supabase RLS policies prevent unauthorized access
- **API Key Encryption**: Sensitive keys stored with encryption
- **Rate Limiting**: Prevents abuse with Supabase rate limits

## 📊 Performance

- **Sandbox Boot**: <10 seconds (E2B)
- **LLM Response**: <3 seconds (Gemini 2.0 Flash)
- **Page Load**: <2 seconds (Vite optimization)
- **Real-time Logs**: <100ms latency (Supabase Realtime)

## 💰 Cost Structure

### Free Tier (Recommended for MVP)

| Service | Free Tier | Limits |
|---------|-----------|--------|
| Gemini 2.0 Flash | Unlimited requests | 15 RPM per user |
| E2B Sandboxes | $100 credits | ~200 sandbox-hours |
| Supabase | 500MB DB + 1GB storage | 50k monthly active users |
| Vercel | Unlimited | 100GB bandwidth |

**Target**: 95% of users stay within free tiers

## 🗺️ Roadmap

### Phase 1: MVP (Completed ✅)
- [x] Basic UI with 3-panel layout
- [x] Gemini integration with function calling
- [x] Meta-tooling system (tool_creator)
- [x] Tool library with persistence
- [x] Agent orchestration (ReAct pattern)
- [x] Authentication & user management

### Phase 2: Enhancement (Next 4 weeks)
- [ ] Advanced tool versioning
- [ ] Tool composition (combine multiple tools)
- [ ] Multimodal input (images, videos)
- [ ] Native image generation
- [ ] Community tool marketplace

### Phase 3: Scaling (Weeks 9-12)
- [ ] Public tool library
- [ ] Usage analytics dashboard
- [ ] Monetization (Pro tier)
- [ ] Team workspaces

### Phase 4: Native Desktop App (Months 4-6)
- [ ] Electron/Tauri app
- [ ] Local sandbox execution
- [ ] Offline mode
- [ ] Native OS integrations

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Lovable.dev** - AI-powered full-stack development
- **Perplexity Spaces** - Backend logic generation
- **Google Gemini Team** - Free LLM with function calling
- **E2B Team** - Cloud sandbox infrastructure
- **Supabase Team** - Backend-as-a-service platform
- **Shadcn** - Beautiful UI component library

## 📞 Support

- **Documentation**: [Coming soon]
- **Discord**: [Coming soon]
- **Email**: support@agentbox.dev
- **Issues**: [GitHub Issues](https://github.com/yourusername/agentbox/issues)

## 🌐 Links

- **Website**: [agentbox.dev](https://agentbox.dev)
- **Demo Video**: [Coming soon]
- **Blog**: [Coming soon]
- **Twitter**: [@AgentBoxDev](https://twitter.com/AgentBoxDev)

---

Built with ❤️ by the AgentBox Team

**Powered by:** Google Gemini 2.0 Flash (Free) • E2B Sandboxes • Supabase • React + Vite
