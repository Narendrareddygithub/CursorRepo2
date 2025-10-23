-- AgentBox Database Schema
-- Version: 1.0.0
-- Description: Initial schema for AgentBox self-evolving AI agent sandbox

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto for encryption
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table (handled by Supabase Auth)
-- This is a reference to auth.users

-- Sandboxes table
CREATE TABLE IF NOT EXISTS sandboxes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    e2b_sandbox_id TEXT,
    status TEXT NOT NULL CHECK (status IN ('creating', 'running', 'stopped', 'terminated')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    terminated_at TIMESTAMP WITH TIME ZONE,
    config JSONB NOT NULL DEFAULT '{
        "memory_mb": 2048,
        "timeout_minutes": 60,
        "internet_enabled": true
    }'::jsonb,
    CONSTRAINT sandboxes_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sandbox_id UUID NOT NULL REFERENCES sandboxes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'running', 'completed', 'failed')),
    result JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    token_usage INTEGER DEFAULT 0,
    CONSTRAINT tasks_sandbox_id_fkey FOREIGN KEY (sandbox_id) REFERENCES sandboxes(id),
    CONSTRAINT tasks_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);

-- Tools table (agent-created tools)
CREATE TABLE IF NOT EXISTS tools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    tool_name TEXT NOT NULL,
    tool_description TEXT NOT NULL,
    tool_code TEXT NOT NULL,
    tool_spec JSONB NOT NULL,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    version INTEGER DEFAULT 1,
    CONSTRAINT tools_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
    CONSTRAINT tools_user_tool_unique UNIQUE (user_id, tool_name)
);

-- Tool versions table (for history tracking)
CREATE TABLE IF NOT EXISTS tool_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tool_id UUID NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
    tool_code TEXT NOT NULL,
    version INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT tool_versions_tool_id_fkey FOREIGN KEY (tool_id) REFERENCES tools(id)
);

-- Logs table
CREATE TABLE IF NOT EXISTS logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sandbox_id UUID NOT NULL REFERENCES sandboxes(id) ON DELETE CASCADE,
    task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
    log_level TEXT NOT NULL CHECK (log_level IN ('info', 'warning', 'error', 'success')),
    message TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT logs_sandbox_id_fkey FOREIGN KEY (sandbox_id) REFERENCES sandboxes(id)
);

-- API Keys table (encrypted storage)
CREATE TABLE IF NOT EXISTS api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL CHECK (provider IN ('gemini', 'e2b')),
    encrypted_key TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT api_keys_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
    CONSTRAINT api_keys_user_provider_unique UNIQUE (user_id, provider)
);

-- Indexes for performance
CREATE INDEX idx_sandboxes_user_id ON sandboxes(user_id);
CREATE INDEX idx_sandboxes_status ON sandboxes(status);
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_sandbox_id ON tasks(sandbox_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tools_user_id ON tools(user_id);
CREATE INDEX idx_tools_usage_count ON tools(usage_count DESC);
CREATE INDEX idx_logs_sandbox_id ON logs(sandbox_id);
CREATE INDEX idx_logs_task_id ON logs(task_id);
CREATE INDEX idx_logs_created_at ON logs(created_at DESC);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE sandboxes ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE tool_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- Sandboxes policies
CREATE POLICY "Users can view their own sandboxes"
    ON sandboxes FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own sandboxes"
    ON sandboxes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own sandboxes"
    ON sandboxes FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own sandboxes"
    ON sandboxes FOR DELETE
    USING (auth.uid() = user_id);

-- Tasks policies
CREATE POLICY "Users can view their own tasks"
    ON tasks FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own tasks"
    ON tasks FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tasks"
    ON tasks FOR UPDATE
    USING (auth.uid() = user_id);

-- Tools policies
CREATE POLICY "Users can view their own tools"
    ON tools FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own tools"
    ON tools FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tools"
    ON tools FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tools"
    ON tools FOR DELETE
    USING (auth.uid() = user_id);

-- Tool versions policies
CREATE POLICY "Users can view tool versions for their tools"
    ON tool_versions FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM tools
        WHERE tools.id = tool_versions.tool_id
        AND tools.user_id = auth.uid()
    ));

CREATE POLICY "Users can create tool versions for their tools"
    ON tool_versions FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM tools
        WHERE tools.id = tool_versions.tool_id
        AND tools.user_id = auth.uid()
    ));

-- Logs policies
CREATE POLICY "Users can view logs for their sandboxes"
    ON logs FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM sandboxes
        WHERE sandboxes.id = logs.sandbox_id
        AND sandboxes.user_id = auth.uid()
    ));

CREATE POLICY "Users can create logs for their sandboxes"
    ON logs FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM sandboxes
        WHERE sandboxes.id = logs.sandbox_id
        AND sandboxes.user_id = auth.uid()
    ));

-- API Keys policies
CREATE POLICY "Users can view their own API keys"
    ON api_keys FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own API keys"
    ON api_keys FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own API keys"
    ON api_keys FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own API keys"
    ON api_keys FOR DELETE
    USING (auth.uid() = user_id);

-- Database functions

-- Function to increment tool usage count
CREATE OR REPLACE FUNCTION increment_tool_usage(tool_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE tools
    SET usage_count = usage_count + 1,
        updated_at = NOW()
    WHERE id = tool_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create tool version on update
CREATE OR REPLACE FUNCTION create_tool_version()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.tool_code IS DISTINCT FROM NEW.tool_code THEN
        INSERT INTO tool_versions (tool_id, tool_code, version)
        VALUES (NEW.id, OLD.tool_code, OLD.version);
        
        NEW.version = OLD.version + 1;
        NEW.updated_at = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically version tools
CREATE TRIGGER tool_version_trigger
    BEFORE UPDATE ON tools
    FOR EACH ROW
    EXECUTE FUNCTION create_tool_version();

-- Function to clean up old logs (keep last 1000 per sandbox)
CREATE OR REPLACE FUNCTION cleanup_old_logs()
RETURNS VOID AS $$
BEGIN
    DELETE FROM logs
    WHERE id IN (
        SELECT id FROM (
            SELECT id,
                   ROW_NUMBER() OVER (PARTITION BY sandbox_id ORDER BY created_at DESC) as rn
            FROM logs
        ) t
        WHERE t.rn > 1000
    );
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, authenticated, service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO postgres, authenticated, service_role;

-- Comments for documentation
COMMENT ON TABLE sandboxes IS 'Cloud sandboxes where agents execute tasks';
COMMENT ON TABLE tasks IS 'User-assigned tasks for agents to complete';
COMMENT ON TABLE tools IS 'Agent-created tools that persist across sessions';
COMMENT ON TABLE tool_versions IS 'Version history of tools for rollback capability';
COMMENT ON TABLE logs IS 'Execution logs from sandboxes and tasks';
COMMENT ON TABLE api_keys IS 'Encrypted API keys for external services';

-- Initial data (optional sample)
-- This can be used for testing or demo purposes
-- INSERT INTO public.tools (user_id, tool_name, tool_description, tool_code, tool_spec)
-- VALUES (...);
