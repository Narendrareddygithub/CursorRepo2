# AgentBox Architecture Documentation

## Overview

AgentBox is built on a **meta-tooling architecture** where AI agents autonomously create their own tools to complete tasks. This document explains the technical architecture, design decisions, and implementation details.

## Core Principles

### 1. Meta-Tooling First
**Principle**: "The agent doesn't need tools; it needs the ability to create tools"

Instead of providing agents with a fixed set of pre-programmed tools, AgentBox gives agents a single meta-tool called `tool_creator` that can generate custom tools on-demand.

**Benefits:**
- Agent capabilities evolve over time
- Reduces engineering effort (no need to pre-build tools)
- Tools are optimized for specific use cases
- Tool library grows organically based on actual needs

### 2. Web-First, Native Later
**Current**: Web application for rapid iteration and accessibility  
**Future**: Native desktop app for advanced OS-level capabilities

### 3. Zero-Cost Stack
Leverage free tiers to eliminate API cost barriers:
- Gemini 2.0 Flash (free, unlimited with rate limits)
- E2B ($100 free credits)
- Supabase (free tier)

## System Architecture

### High-Level Components

```
┌─────────────────────────────────────────────────────────────┐
│                    User Interface (React)                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────────┐│
│  │ Landing  │  │ Sandbox  │  │ Tool     │  │ Dashboard   ││
│  │ Page     │  │ View     │  │ Library  │  │ Settings    ││
│  └──────────┘  └──────────┘  └──────────┘  └─────────────┘│
└───────────────────┬─────────────────────────────────────────┘
                    │ WebSocket + REST API
┌───────────────────▼─────────────────────────────────────────┐
│              Supabase Backend                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │
│  │ PostgreSQL   │  │ Edge         │  │ Realtime        │ │
│  │ Database     │  │ Functions    │  │ (Logs Stream)   │ │
│  └──────────────┘  └──────────────┘  └──────────────────┘ │
└───────────────────┬───────────┬─────────────────────────────┘
                    │           │
        ┌───────────▼─────┐ ┌──▼─────────────────────┐
        │  Gemini API     │ │  E2B Sandboxes        │
        │  (LLM + Tools)  │ │  (Code Execution)     │
        └─────────────────┘ └────────────────────────┘
```

### Data Flow: Task Execution

```
1. User Input (Natural Language Task)
   ↓
2. Frontend → Supabase: Create Task Record
   ↓
3. Frontend → Agent Service: Start Execution
   ↓
4. Agent Service:
   a. Load User's Tool Library from Supabase
   b. Initialize Gemini with tool_creator function
   c. Send task to Gemini for analysis
   ↓
5. Gemini Reasoning (ReAct Loop):
   Thought → "I need tool X to complete this"
   ↓
   Decision:
   - If tool exists in library → Use it
   - If tool doesn't exist → Call tool_creator
   ↓
6. Tool Creation (if needed):
   a. Gemini calls tool_creator function
   b. Agent generates Python code from specification
   c. Validates code syntax
   d. Saves to Supabase tools table
   e. Adds to in-memory tool library
   ↓
7. Tool Execution:
   a. Load tool code
   b. Execute in E2B sandbox
   c. Capture output
   d. Stream logs to Supabase
   ↓
8. Result Processing:
   a. Gemini evaluates output
   b. Decides next action or completion
   c. Updates task status
   ↓
9. Real-time Updates:
   - Logs streamed to frontend via Supabase Realtime
   - UI updates automatically
   ↓
10. Task Complete:
    - Save results to database
    - Update tool usage counts
    - Return to user
```

## Component Deep Dive

### Frontend Architecture

**Framework**: React 18 + TypeScript + Vite

**Key Libraries:**
- **Routing**: React Router v6
- **State Management**: 
  - Zustand (client state: auth, sandbox, agent)
  - TanStack Query (server state caching)
- **UI**: Tailwind CSS + Shadcn UI components
- **API Client**: Supabase JS client

**State Structure:**

```typescript
// Auth Store
{
  user: User | null,
  loading: boolean
}

// Sandbox Store
{
  activeSandbox: Sandbox | null,
  logs: Log[]
}

// Agent Store
{
  isRunning: boolean,
  currentTask: Task | null,
  messages: AgentMessage[]
}
```

**Component Hierarchy:**

```
App
├── Landing
├── Auth
│   ├── Login
│   └── Signup
└── Protected Routes
    ├── Dashboard
    │   ├── SandboxList
    │   └── TaskHistory
    ├── Sandbox (Main Interface)
    │   ├── TaskInput (Left Panel)
    │   ├── Terminal (Center Panel)
    │   └── StatusPanel (Right Panel)
    ├── Tools
    │   └── ToolCard[]
    └── Settings
```

### Backend Architecture (Supabase)

**Database Schema:**

```sql
-- Core Tables
users (auth.users)        # Managed by Supabase Auth
sandboxes                 # E2B sandbox instances
tasks                     # User-assigned tasks
tools                     # Agent-created tools
tool_versions             # Tool history tracking
logs                      # Execution logs
api_keys                  # Encrypted credentials
```

**Relationships:**
- Users → Sandboxes (1:N)
- Sandboxes → Tasks (1:N)
- Users → Tools (1:N)
- Tools → ToolVersions (1:N)
- Sandboxes → Logs (1:N)

**Row Level Security (RLS):**

All tables enforce user-level isolation:
```sql
-- Example: Tools table policy
CREATE POLICY "Users can view their own tools"
    ON tools FOR SELECT
    USING (auth.uid() = user_id);
```

**Edge Functions:**

Future implementation for server-side agent orchestration:
- `create-sandbox`: Initialize E2B sandbox
- `execute-task`: Run agent workflow
- `create-tool`: Validate and save tool
- `load-tool-library`: Fetch user's tools

**Realtime Subscriptions:**

```typescript
// Subscribe to logs for live updates
supabase
  .channel(`logs:${sandboxId}`)
  .on('postgres_changes', 
    { event: 'INSERT', table: 'logs' },
    (payload) => addLog(payload.new)
  )
  .subscribe()
```

### Agent Orchestration

**Pattern**: ReAct (Reasoning + Acting)

**Implementation** (`src/lib/agent.ts`):

```typescript
class MetaToolAgent {
  private gemini: GeminiAgent
  private toolLibrary: Tool[]
  
  async executeTask(taskDescription: string) {
    // 1. Initialize with tool library
    await this.gemini.startTask(taskDescription)
    
    // 2. ReAct loop
    while (!complete && iterations < MAX_ITERATIONS) {
      // Reason: Get agent's next thought
      const response = await this.gemini.getResponse()
      
      // Act: Handle function calls
      if (response.type === 'function_call') {
        if (response.name === 'tool_creator') {
          // Create new tool
          const tool = await this.createTool(response.args)
          this.toolLibrary.push(tool)
          
          // Send result back to agent
          await this.gemini.sendFunctionResult(tool)
        }
      }
      
      // Observe: Check completion
      if (response.type === 'complete') break
    }
    
    return result
  }
}
```

**Tool Creation Flow:**

```typescript
async createTool(input: ToolCreatorInput) {
  // 1. Generate Python code from specification
  const code = generateToolCode({
    name: input.tool_name,
    description: input.tool_description,
    parameters: input.input_parameters,
    implementation: input.implementation_plan
  })
  
  // 2. Build JSON schema
  const spec = {
    name: input.tool_name,
    description: input.tool_description,
    input_schema: buildSchema(input.parameters)
  }
  
  // 3. Save to database
  const tool = await toolsApi.createTool({
    user_id: this.userId,
    tool_name: input.tool_name,
    tool_code: code,
    tool_spec: spec
  })
  
  // 4. Add to in-memory library
  return tool
}
```

### Gemini Integration

**Model**: `gemini-2.0-flash-exp` (free tier)

**Function Calling Setup:**

```typescript
const tool_creator_function = {
  name: 'tool_creator',
  description: 'Creates a new custom tool...',
  parameters: {
    type: 'object',
    properties: {
      tool_name: { type: 'string' },
      tool_description: { type: 'string' },
      input_parameters: { type: 'array' },
      implementation_plan: { type: 'string' }
    },
    required: ['tool_name', 'tool_description', 'input_parameters']
  }
}

// Initialize chat with function
const chat = model.startChat({
  tools: [{ functionDeclarations: [tool_creator_function] }]
})
```

**System Prompt:**

Key instructions for meta-tooling behavior:
```
You are an AI agent with meta-tooling capabilities.

CORE PRINCIPLE:
- You start with ONE tool: tool_creator
- When you need a capability, CREATE that tool
- Once created, tools are saved for future use

TOOL CREATION GUIDELINES:
1. Check library for existing tools first
2. Design reusable, parameterized tools
3. Follow standard Python template
4. Test after creation

EXECUTION FLOW:
1. Analyze task requirements
2. Identify needed capabilities
3. Create missing tools
4. Execute tools to complete task
5. Return clear results
```

### E2B Sandbox Integration

**Purpose**: Safe isolated environment for code execution

**Sandbox Lifecycle:**

```typescript
// 1. Create sandbox
const sandbox = await sandboxesApi.createSandbox({
  user_id: userId,
  config: {
    memory_mb: 2048,
    timeout_minutes: 60,
    internet_enabled: true
  }
})

// 2. Initialize E2B instance
const e2b = await Sandbox.create({
  template: 'base',
  metadata: { sandbox_id: sandbox.id }
})

// 3. Execute code
const result = await e2b.filesystem.write('/tool.py', toolCode)
const output = await e2b.process.start('python /tool.py')

// 4. Capture logs
console.log(output.stdout)

// 5. Clean up
await e2b.close()
await sandboxesApi.updateSandbox(sandbox.id, { 
  status: 'terminated' 
})
```

**Pre-installed Packages:**
- Python 3.11 + pip
- Node.js 20 LTS
- Common libraries: requests, beautifulsoup4, pandas, numpy

## Design Decisions

### Why Gemini Over OpenAI?

**Pros:**
- Free tier with 15 RPM (vs. OpenAI's paid-only)
- Native function calling support
- Multimodal capabilities (images, video)
- Built-in code execution
- 1M token context window

**Cons:**
- Less mature than GPT-4
- Smaller community

**Decision**: Free tier is critical for MVP accessibility

### Why Supabase Over Firebase?

**Pros:**
- PostgreSQL (more powerful than Firestore)
- Built-in Realtime (WebSocket)
- Row Level Security
- RESTful API + client libraries
- Better for relational data (tools, tasks, versions)

**Cons:**
- Smaller ecosystem than Firebase
- Less mature edge functions

**Decision**: PostgreSQL + RLS better fits our data model

### Why E2B Over Docker?

**Pros:**
- Managed infrastructure (no DevOps)
- Fast boot times (<10s vs. 30s+ for Docker)
- Built-in isolation and security
- Generous free credits ($100)
- Simple API

**Cons:**
- Vendor lock-in
- Cost at scale

**Decision**: Speed and simplicity for MVP

### Why Web-First Over Native?

**Pros:**
- Instant access (no installation)
- Faster development with modern web tools
- Easier updates and iteration
- Cross-platform by default
- Lovable/AI tools optimized for web

**Cons:**
- Limited OS-level access
- Depends on internet connection
- Less performant for heavy tasks

**Decision**: Web for MVP validation, native app in Phase 4

## Performance Optimizations

### Frontend
- **Code Splitting**: React Router lazy loading
- **Memoization**: React.memo for expensive components
- **Virtualization**: For large tool lists
- **Debouncing**: Search inputs

### Backend
- **Database Indexes**: On user_id, status, created_at
- **Connection Pooling**: Supabase automatic
- **Query Optimization**: Select only needed columns
- **Caching**: TanStack Query with 5-minute stale time

### Agent
- **Context Caching**: Reuse system prompts (Gemini feature)
- **Tool Library Compression**: Send only tool names/descriptions
- **Streaming Responses**: Progressive UI updates
- **Max Iterations**: Prevent infinite loops (100 limit)

## Security Considerations

### Sandbox Isolation
- E2B provides process-level isolation
- No network access to host machine
- Timeout enforcement (1-8 hours)
- Resource limits (CPU, memory)

### Database Security
- Row Level Security on all tables
- User can only access their own data
- API keys encrypted at rest
- No direct database access from frontend

### API Security
- Supabase handles auth tokens (JWT)
- Rate limiting via Supabase
- CORS properly configured
- Input validation on all endpoints

### Code Execution Safety
- All agent code runs in sandbox, not on server
- No `eval()` or `exec()` on backend
- Tool code validated before saving
- User can review tool code before execution

## Monitoring & Observability

### Metrics to Track
- Task success rate
- Tool creation rate
- Tool reuse rate
- Average execution time
- Error rates by type
- Token usage per user
- Sandbox boot time

### Logging
- Frontend: Console errors + Sentry
- Backend: Supabase logs table
- Sandbox: Real-time streaming to logs table

### Alerts
- Free tier quota warnings (80% threshold)
- Failed task spike (>20% error rate)
- Sandbox timeout issues
- Database connection errors

## Scaling Strategies

### Horizontal Scaling
- **Frontend**: Vercel auto-scales
- **Database**: Supabase read replicas (paid tier)
- **Edge Functions**: Auto-scaling included

### Vertical Scaling
- Upgrade Supabase plan (more DB resources)
- Increase sandbox size (4GB→8GB RAM)
- Use Gemini Pro if free tier insufficient

### Cost Optimization
- Archive old logs (>30 days)
- Compress tool library context
- Reuse sandboxes when possible
- Cache frequently used prompts

## Future Architecture

### Phase 2: Microservices
- Separate agent orchestration service
- Dedicated tool execution workers
- Message queue for async tasks

### Phase 3: Desktop App
- Electron or Tauri framework
- Local sandbox (Docker or VMs)
- Sync tool library with cloud
- Offline mode with local LLMs

### Phase 4: Multi-Agent
- Agent collaboration protocol
- Specialized agent roles
- Shared tool marketplace
- Agent-to-agent communication

## Testing Strategy

### Unit Tests
- Tool generation logic
- Database operations
- Utility functions

### Integration Tests
- Agent execution flow
- Gemini function calling
- Supabase CRUD operations

### E2E Tests
- User signup → create sandbox → run task
- Tool creation → library persistence
- Real-time log streaming

### Performance Tests
- Concurrent task execution
- Large tool library loading
- Database query performance

## Deployment

### Current (MVP)
- **Frontend**: Vercel (auto-deploy from main branch)
- **Backend**: Supabase Cloud (managed)
- **Environment**: Production-only (dev = local)

### CI/CD Pipeline
```yaml
# GitHub Actions
1. Lint & Type Check
2. Run Tests
3. Build Frontend
4. Deploy to Vercel
5. Run Smoke Tests
```

### Rollback Strategy
- Vercel instant rollback (one click)
- Database migrations are versioned
- Keep previous Docker images

## Conclusion

AgentBox's architecture is designed for:
1. **Rapid iteration** (web-first, AI-dev tools)
2. **Zero cost** (free tier stack)
3. **Self-evolution** (meta-tooling pattern)
4. **Scalability** (microservices-ready)

The meta-tooling pattern is the key innovation that enables agents to become more capable over time without manual engineering effort.
