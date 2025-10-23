# AgentBox Deployment Guide

This guide walks you through deploying AgentBox to production.

## Prerequisites

Before deploying, ensure you have:

- ✅ A Supabase project created
- ✅ Google Gemini API key
- ✅ E2B API key (optional for full functionality)
- ✅ Vercel account (for frontend hosting)
- ✅ GitHub repository (for CI/CD)

## Step-by-Step Deployment

### 1. Set Up Supabase

#### Create Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in project details:
   - Name: `agentbox-production`
   - Database Password: (generate strong password)
   - Region: Choose closest to your users

#### Run Database Migration
1. Go to SQL Editor in Supabase dashboard
2. Copy contents of `supabase/migrations/001_initial_schema.sql`
3. Paste and run the migration
4. Verify tables are created under Database > Tables

#### Configure Authentication
1. Go to Authentication > Providers
2. Enable Email provider (enabled by default)
3. Optional: Enable Google OAuth:
   - Get credentials from [Google Cloud Console](https://console.cloud.google.com)
   - Add to Supabase auth providers
   - Configure redirect URLs

#### Get API Credentials
1. Go to Settings > API
2. Copy:
   - Project URL (`VITE_SUPABASE_URL`)
   - `anon` public key (`VITE_SUPABASE_ANON_KEY`)

### 2. Set Up Vercel

#### Connect Repository
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Configure project:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

#### Configure Environment Variables
Add these environment variables in Vercel dashboard:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_GEMINI_API_KEY=your_gemini_key
VITE_E2B_API_KEY=your_e2b_key
VITE_GEMINI_MODEL=gemini-2.0-flash-exp
```

⚠️ **Security Note**: In production, NEVER commit `.env` files. Always use Vercel's environment variables.

#### Deploy
1. Click "Deploy"
2. Wait for build to complete
3. Visit your production URL

### 3. Configure Custom Domain (Optional)

1. In Vercel dashboard, go to Settings > Domains
2. Add your custom domain (e.g., `agentbox.dev`)
3. Update DNS records as instructed
4. Enable HTTPS (automatic with Vercel)

### 4. Post-Deployment Configuration

#### Update Supabase Redirect URLs
1. Go to Supabase > Authentication > URL Configuration
2. Add production URLs:
   - Site URL: `https://your-domain.com`
   - Redirect URLs: 
     - `https://your-domain.com/auth/callback`
     - `https://your-domain.com/app/dashboard`

#### Test Critical Flows
- ✅ Sign up new account
- ✅ Create sandbox
- ✅ Run a simple task
- ✅ Check tool library
- ✅ Real-time logs work

### 5. Monitoring & Analytics

#### Vercel Analytics
1. Enable in Vercel dashboard
2. Track page views and performance
3. Set up alerts for errors

#### Supabase Logs
1. Monitor database queries under Logs
2. Check API usage under Reports
3. Set up alerts for quota warnings

#### Error Tracking (Optional)
Integrate Sentry for error monitoring:

```bash
npm install @sentry/react
```

```typescript
// src/main.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});
```

## CI/CD Pipeline

### GitHub Actions (Recommended)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Type check
        run: npm run type-check
        
      - name: Lint
        run: npm run lint
        
      - name: Build
        run: npm run build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
          VITE_GEMINI_API_KEY: ${{ secrets.VITE_GEMINI_API_KEY }}
          
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### Required GitHub Secrets
- `VERCEL_TOKEN`: From Vercel account settings
- `VERCEL_ORG_ID`: From Vercel project settings
- `VERCEL_PROJECT_ID`: From Vercel project settings
- All `VITE_*` environment variables

## Database Migrations

### Running New Migrations

When you add new database changes:

```sql
-- Create new file: supabase/migrations/002_new_feature.sql

-- Add your changes
ALTER TABLE tools ADD COLUMN category TEXT;

-- Create index if needed
CREATE INDEX idx_tools_category ON tools(category);
```

Run migration:
1. Go to Supabase SQL Editor
2. Run the new migration
3. Test on staging first, then production

### Rollback Strategy

If something goes wrong:

```sql
-- supabase/migrations/002_rollback.sql
ALTER TABLE tools DROP COLUMN category;
DROP INDEX idx_tools_category;
```

## Performance Optimization

### Frontend Optimization
- ✅ Code splitting with React.lazy()
- ✅ Image optimization (use WebP)
- ✅ Minimize bundle size
- ✅ Enable Vercel compression

### Database Optimization
- ✅ Add indexes on frequently queried columns
- ✅ Use `select()` with specific columns
- ✅ Enable connection pooling
- ✅ Archive old logs (>30 days)

### API Rate Limits
Monitor and respect free tier limits:
- Gemini: 15 RPM per user
- E2B: Track sandbox-hours
- Supabase: Monitor database size

## Scaling Considerations

### Free Tier → Pro Tier

When to upgrade:

**Supabase Free → Pro ($25/mo)**
- Database > 500MB
- Storage > 1GB
- Need read replicas
- >50k monthly active users

**E2B Free → Paid**
- Used $100 credits
- Need longer sandbox timeouts
- Require more compute power

**Gemini Free → Paid**
- Need >15 RPM per user
- Require SLA guarantees
- Want dedicated support

### Horizontal Scaling

As you grow:
1. Use Supabase read replicas
2. Add CDN for static assets
3. Implement caching layer (Redis)
4. Consider edge functions for heavy logic

## Security Checklist

Before going live:

- [ ] All API keys in environment variables (not code)
- [ ] Supabase RLS policies tested
- [ ] HTTPS enabled (automatic with Vercel)
- [ ] Rate limiting configured
- [ ] Input validation on all forms
- [ ] SQL injection prevention (Supabase client handles this)
- [ ] XSS prevention (React handles this)
- [ ] CORS properly configured

## Backup Strategy

### Database Backups
Supabase automatically backs up daily. To manually backup:

```bash
# Export via Supabase CLI
supabase db dump > backup.sql
```

### Tool Library Export
Users can export their tools via the UI. For admin backup:

```sql
-- Export all tools to JSON
COPY (
  SELECT row_to_json(t)
  FROM tools t
) TO '/tmp/tools_backup.json';
```

## Troubleshooting

### Build Fails on Vercel
- Check environment variables are set
- Verify Node version (20+)
- Clear cache and redeploy

### Database Connection Issues
- Check Supabase project status
- Verify API keys are correct
- Check RLS policies aren't blocking

### Gemini API Errors
- Verify API key is valid
- Check rate limits (15 RPM)
- Ensure model name is correct

### Real-time Logs Not Working
- Check Supabase Realtime is enabled
- Verify RLS policies on logs table
- Check WebSocket connection in browser console

## Maintenance

### Regular Tasks
- **Daily**: Monitor error rates
- **Weekly**: Review database size and costs
- **Monthly**: Archive old logs, review analytics
- **Quarterly**: Update dependencies

### Dependency Updates

```bash
# Check for updates
npm outdated

# Update non-breaking
npm update

# Update major versions carefully
npm install react@latest
```

### Database Cleanup

```sql
-- Delete old logs (>30 days)
DELETE FROM logs
WHERE created_at < NOW() - INTERVAL '30 days';

-- Delete terminated sandboxes (>7 days)
DELETE FROM sandboxes
WHERE status = 'terminated'
AND terminated_at < NOW() - INTERVAL '7 days';
```

## Support

If you encounter issues during deployment:

1. Check [Supabase Status](https://status.supabase.com/)
2. Check [Vercel Status](https://www.vercel-status.com/)
3. Review [GitHub Discussions](https://github.com/yourusername/agentbox/discussions)
4. Join our [Discord](coming-soon)

---

**Deployment Checklist Summary:**

- [ ] Supabase project created and migrated
- [ ] Environment variables configured in Vercel
- [ ] Repository connected to Vercel
- [ ] Production deployment successful
- [ ] Custom domain configured (optional)
- [ ] Auth redirect URLs updated
- [ ] Critical flows tested
- [ ] Monitoring enabled
- [ ] Backup strategy implemented
- [ ] Security checklist completed

🎉 **You're live!** Visit your production URL and start building your self-evolving AI agent.
