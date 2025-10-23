-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE sandbox_status AS ENUM ('creating', 'running', 'stopped', 'terminated');
CREATE TYPE task_status AS ENUM ('pending', 'running', 'completed', 'failed');
CREATE TYPE log_level AS ENUM ('info', 'warning', 'error');

-- Sandboxes table
CREATE TABLE sandboxes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    e2b_sandbox_id TEXT NOT NULL,
    status sandbox_status DEFAULT 'creating',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    terminated_at TIMESTAMP WITH TIME ZONE,
    config JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Tasks table
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sandbox_id UUID REFERENCES sandboxes(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    status task_status DEFAULT 'pending',
    result JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    token_usage INTEGER
);

-- Tools table (agent-created tools)
CREATE TABLE tools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    tool_name TEXT NOT NULL,
    tool_description TEXT NOT NULL,
    tool_code TEXT NOT NULL,
    tool_spec JSONB NOT NULL,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    version INTEGER DEFAULT 1,
    UNIQUE(user_id, tool_name)
);

-- Tool versions table (for history)
CREATE TABLE tool_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tool_id UUID REFERENCES tools(id) ON DELETE CASCADE,
    tool_code TEXT NOT NULL,
    version INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Logs table
CREATE TABLE logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sandbox_id UUID REFERENCES sandboxes(id) ON DELETE CASCADE,
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    log_level log_level NOT NULL,
    message TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- API Keys table (encrypted)
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    encrypted_key TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, provider)
);

-- Indexes for performance
CREATE INDEX idx_sandboxes_user_id ON sandboxes(user_id);
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_sandbox_id ON tasks(sandbox_id);
CREATE INDEX idx_tools_user_id ON tools(user_id);
CREATE INDEX idx_tools_tool_name ON tools(tool_name);
CREATE INDEX idx_logs_sandbox_id ON logs(sandbox_id);
CREATE INDEX idx_logs_task_id ON logs(task_id);
CREATE INDEX idx_logs_created_at ON logs(created_at);

-- Row Level Security (RLS)
ALTER TABLE sandboxes ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE tool_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own sandboxes" ON sandboxes
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own sandboxes" ON sandboxes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own sandboxes" ON sandboxes
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own tasks" ON tasks
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tasks" ON tasks
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tasks" ON tasks
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own tools" ON tools
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tools" ON tools
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tools" ON tools
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tools" ON tools
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view logs for their sandboxes" ON logs
    FOR SELECT USING (
        sandbox_id IN (
            SELECT id FROM sandboxes WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert logs for their sandboxes" ON logs
    FOR INSERT WITH CHECK (
        sandbox_id IN (
            SELECT id FROM sandboxes WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view their own API keys" ON api_keys
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own API keys" ON api_keys
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own API keys" ON api_keys
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own API keys" ON api_keys
    FOR DELETE USING (auth.uid() = user_id);

-- Functions
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers
CREATE TRIGGER update_tools_updated_at BEFORE UPDATE ON tools
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to increment tool usage
CREATE OR REPLACE FUNCTION increment_tool_usage(tool_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE tools 
    SET usage_count = usage_count + 1 
    WHERE id = tool_id;
END;
$$ LANGUAGE plpgsql;

-- Function to get tool library for user
CREATE OR REPLACE FUNCTION get_tool_library(user_uuid UUID)
RETURNS TABLE (
    id UUID,
    tool_name TEXT,
    tool_description TEXT,
    tool_code TEXT,
    tool_spec JSONB,
    usage_count INTEGER,
    created_at TIMESTAMP WITH TIME ZONE,
    version INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        t.id,
        t.tool_name,
        t.tool_description,
        t.tool_code,
        t.tool_spec,
        t.usage_count,
        t.created_at,
        t.version
    FROM tools t
    WHERE t.user_id = user_uuid
    ORDER BY t.usage_count DESC, t.created_at DESC;
END;
$$ LANGUAGE plpgsql;