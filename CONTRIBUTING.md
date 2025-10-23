# Contributing to AgentBox

Thank you for considering contributing to AgentBox! This document provides guidelines and instructions for contributing.

## Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct:

- Be respectful and inclusive
- Welcome newcomers
- Focus on what is best for the community
- Show empathy towards other community members

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When creating a bug report, include:

- **Clear title** and description
- **Steps to reproduce** the issue
- **Expected behavior** vs **actual behavior**
- **Screenshots** if applicable
- **Environment details** (browser, OS, Node version)

**Bug Report Template:**

```markdown
**Describe the bug**
A clear description of what the bug is.

**To Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What you expected to happen.

**Screenshots**
If applicable, add screenshots.

**Environment:**
- Browser: [e.g., Chrome 120]
- OS: [e.g., macOS 14]
- Node version: [e.g., 20.10.0]
```

### Suggesting Features

Feature suggestions are welcome! Please:

1. Check if the feature has already been suggested
2. Provide a clear use case
3. Explain why this feature would be useful
4. Consider implementation complexity

**Feature Request Template:**

```markdown
**Problem Statement**
What problem does this feature solve?

**Proposed Solution**
How would you implement this?

**Alternatives Considered**
What other approaches did you think about?

**Additional Context**
Any other relevant information.
```

### Pull Requests

#### Before You Start

1. **Fork the repository** and create your branch from `main`
2. **Check existing PRs** to avoid duplicate work
3. **Open an issue** for major changes to discuss first

#### Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/agentbox.git
cd agentbox

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Add your API keys

# Start development server
npm run dev
```

#### Coding Standards

**TypeScript:**
- Use TypeScript for all new files
- Avoid `any` type, use proper types
- Export types from `src/lib/types.ts`

**React:**
- Use functional components with hooks
- Follow existing component structure
- Use Shadcn UI components when possible

**Naming Conventions:**
- Components: PascalCase (`ToolCard.tsx`)
- Functions: camelCase (`createTool()`)
- Constants: UPPER_SNAKE_CASE (`MAX_ITERATIONS`)
- Files: kebab-case for pages (`tool-library.tsx`)

**Code Style:**
```typescript
// ✅ Good
export function ToolCard({ tool }: { tool: Tool }) {
  const [isExpanded, setIsExpanded] = useState(false)
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>{tool.tool_name}</CardTitle>
      </CardHeader>
    </Card>
  )
}

// ❌ Bad
export function toolCard(props: any) {
  var expanded = false
  return <div>{props.tool.name}</div>
}
```

#### Commit Messages

Follow conventional commits:

```
feat: add tool versioning feature
fix: resolve sandbox timeout issue
docs: update deployment guide
style: format code with prettier
refactor: simplify agent orchestration
test: add unit tests for tool creation
chore: update dependencies
```

#### Pull Request Process

1. **Update your branch**
   ```bash
   git checkout main
   git pull upstream main
   git checkout your-feature-branch
   git rebase main
   ```

2. **Test your changes**
   ```bash
   npm run type-check
   npm run lint
   npm run build
   ```

3. **Create Pull Request**
   - Use a clear, descriptive title
   - Fill out the PR template
   - Link related issues
   - Add screenshots for UI changes
   - Request review from maintainers

**PR Template:**

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Changes Made
- Change 1
- Change 2

## Testing
How did you test this?

## Screenshots (if applicable)
Before/after screenshots

## Checklist
- [ ] Code follows project style
- [ ] Tests pass locally
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

## Project Structure

```
agentbox/
├── src/
│   ├── components/        # React components
│   │   ├── ui/           # Shadcn UI components (don't modify)
│   │   └── ...           # App components
│   ├── lib/              # Core logic
│   │   ├── agent.ts      # Agent orchestration
│   │   ├── gemini.ts     # Gemini integration
│   │   ├── supabase.ts   # Database operations
│   │   ├── store.ts      # State management
│   │   └── types.ts      # TypeScript types
│   ├── pages/            # Page components
│   └── hooks/            # Custom React hooks
├── supabase/
│   └── migrations/       # Database migrations
└── public/               # Static assets
```

## Areas to Contribute

### High Priority

1. **E2B Sandbox Integration** - Currently mock, need real implementation
2. **Tool Execution** - Execute Python tools in sandbox
3. **Testing** - Unit and integration tests
4. **Error Handling** - Improve error messages and recovery
5. **Performance** - Optimize agent loops and UI rendering

### Good First Issues

Look for issues tagged with `good-first-issue`:
- Documentation improvements
- UI enhancements
- Bug fixes in non-critical areas
- Adding example tools

### Advanced Contributions

For experienced contributors:
- Multi-agent collaboration
- Tool marketplace
- Native desktop app (Electron/Tauri)
- Agent optimization algorithms

## Development Guidelines

### Adding a New Feature

1. **Plan**: Write a brief design doc
2. **Types**: Add TypeScript types to `types.ts`
3. **Backend**: Update database schema if needed
4. **Logic**: Implement core logic in `lib/`
5. **UI**: Create/update React components
6. **Test**: Add tests (when testing is set up)
7. **Document**: Update README and docs

### Example: Adding Tool Categories

```typescript
// 1. Update types
// src/lib/types.ts
export interface Tool {
  // ... existing fields
  category: 'web' | 'data' | 'file' | 'custom'
}

// 2. Update database
// supabase/migrations/002_add_categories.sql
ALTER TABLE tools ADD COLUMN category TEXT 
  DEFAULT 'custom' 
  CHECK (category IN ('web', 'data', 'file', 'custom'));

// 3. Update UI
// src/pages/Tools.tsx
<select value={category} onChange={setCategory}>
  <option value="web">Web Scraping</option>
  <option value="data">Data Analysis</option>
  {/* ... */}
</select>

// 4. Update documentation
// README.md - mention new categories feature
```

### Testing (When Implemented)

```typescript
// Example test structure
describe('ToolCreation', () => {
  it('should create a valid tool', async () => {
    const tool = await createTool({
      name: 'test_tool',
      description: 'Test tool',
      parameters: []
    })
    
    expect(tool.tool_name).toBe('test_tool')
    expect(tool.tool_code).toContain('def test_tool')
  })
})
```

## Documentation

When adding features, update:

- **README.md** - User-facing features
- **ARCHITECTURE.md** - Technical details
- **This file** - Contributing guidelines if process changes
- **Code comments** - For complex logic

Use JSDoc for functions:

```typescript
/**
 * Creates a new tool from user specification
 * @param input - Tool creation parameters
 * @returns Created tool object
 * @throws {Error} If tool name already exists
 */
export async function createTool(input: ToolCreatorInput): Promise<Tool> {
  // ...
}
```

## Getting Help

- **GitHub Discussions**: Ask questions
- **Discord** (coming soon): Real-time chat
- **Email**: support@agentbox.dev
- **Documentation**: Check README and ARCHITECTURE.md first

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Invited to private beta features

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to AgentBox! Every contribution, no matter how small, helps build a better tool for the community. 🚀
