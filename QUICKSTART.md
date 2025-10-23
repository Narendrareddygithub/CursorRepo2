# AgentBox - Quick Start Guide

Get AgentBox running in 5 minutes! ⚡

## Prerequisites

- ✅ Node.js 20+
- ✅ A text editor (VS Code recommended)
- ✅ A Supabase account (free tier)

## Step 1: Clone & Install (2 minutes)

```bash
# Clone repository
git clone https://github.com/yourusername/agentbox.git
cd agentbox

# Install dependencies
npm install
```

## Step 2: Get API Keys (3 minutes)

### Gemini API Key (FREE)
1. Visit https://aistudio.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key (starts with `AIza...`)

### Supabase (FREE)
1. Go to https://supabase.com
2. Create new project
3. Go to Settings > API
4. Copy:
   - Project URL
   - `anon` public key

### E2B (Optional for MVP)
1. Visit https://e2b.dev
2. Sign up (free $100 credits)
3. Get API key from dashboard

## Step 3: Configure Environment (30 seconds)

```bash
# Copy example file
cp .env.example .env

# Edit .env with your keys
nano .env  # or use any editor
```

Your `.env` should look like:
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
VITE_GEMINI_API_KEY=AIzaSy...
VITE_E2B_API_KEY=e2b_...  # Optional for now
```

## Step 4: Set Up Database (1 minute)

1. Open Supabase dashboard
2. Go to SQL Editor
3. Copy contents of `supabase/migrations/001_initial_schema.sql`
4. Paste and click "Run"
5. Check Database > Tables - you should see 6 tables

## Step 5: Start Development Server (10 seconds)

```bash
npm run dev
```

Visit http://localhost:3000 🎉

## Quick Test

1. **Sign Up**
   - Click "Get Started Free"
   - Create account with email/password
   - Confirm email (check spam folder)

2. **Create Sandbox**
   - Click "New Sandbox" on dashboard
   - Wait for sandbox to be created

3. **Run First Task**
   - Enter a simple task: "Create a tool that adds two numbers"
   - Click "Start Task"
   - Watch agent think and create tool!

4. **Check Tool Library**
   - Go to Tools page
   - See your first tool created
   - View the generated Python code

## Common Issues

### "Cannot find module '@supabase/supabase-js'"
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### "Supabase URL not found"
Check your `.env` file exists and has correct values

### "Database connection failed"
1. Verify Supabase project is active
2. Check API keys are correct
3. Ensure you ran the migration SQL

### "Agent not responding"
1. Check Gemini API key is valid
2. Verify you have free tier quota left (15 RPM)
3. Check browser console for errors

## Development Workflow

```bash
# Terminal 1: Run dev server
npm run dev

# Terminal 2: Watch types
npm run type-check

# Terminal 3: Run tests (when implemented)
npm test
```

## What to Explore

1. **Landing Page** - `/`
   - Beautiful marketing page
   - "How It Works" section

2. **Dashboard** - `/app/dashboard`
   - Active sandboxes
   - Task history

3. **Sandbox** - `/app/sandbox/:id`
   - 3-panel interface
   - Agent execution
   - Real-time logs

4. **Tool Library** - `/app/tools`
   - All created tools
   - Search functionality
   - Export tools

5. **Settings** - `/app/settings`
   - API key management
   - Account info

## File Structure

```
src/
├── components/ui/     # UI components (Shadcn)
├── lib/
│   ├── agent.ts      # 🤖 Agent orchestration
│   ├── gemini.ts     # 🧠 Gemini integration
│   ├── supabase.ts   # 🗄️ Database
│   ├── store.ts      # 📦 State
│   └── types.ts      # 📝 Types
└── pages/            # Page components
```

## Making Changes

### Add a New Page
```bash
# Create file
touch src/pages/NewPage.tsx

# Add route in App.tsx
<Route path="/app/new" element={<NewPage />} />
```

### Add a New Component
```bash
# Create file
touch src/components/MyComponent.tsx

# Use in pages
import MyComponent from '@/components/MyComponent'
```

### Update Database
```bash
# Create new migration
touch supabase/migrations/002_my_changes.sql

# Run in Supabase SQL Editor
```

## Next Steps

1. **Read Documentation**
   - `README.md` - Overview
   - `ARCHITECTURE.md` - Technical details
   - `DEPLOYMENT.md` - Production setup

2. **Complete E2B Integration**
   - Install SDK: `npm install @e2b/sdk`
   - Implement in `src/lib/sandbox.ts`
   - Test tool execution

3. **Add Tests**
   - Unit tests for lib functions
   - Integration tests for agent
   - E2E tests for user flows

4. **Deploy to Production**
   - Follow `DEPLOYMENT.md`
   - Use Vercel for hosting
   - Monitor with analytics

## Get Help

- **Issues**: https://github.com/yourusername/agentbox/issues
- **Discussions**: https://github.com/yourusername/agentbox/discussions
- **Email**: support@agentbox.dev

## Pro Tips

1. **Use React DevTools** - Install browser extension for debugging
2. **Check Supabase Logs** - Go to Logs section for debugging queries
3. **Monitor Gemini Usage** - Check API dashboard for quota
4. **Use Terminal Tab** - See real-time sandbox output

---

**You're all set!** 🎉

Start by running a simple task and watch your agent create its first tool.

*Happy coding!*
