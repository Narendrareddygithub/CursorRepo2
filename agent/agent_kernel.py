from __future__ import annotations
from dataclasses import dataclass
from typing import Any, Dict, List, Optional
import json

ToolUse = Dict[str, Any]
ToolResult = Dict[str, Any]

@dataclass
class Tool:
    name: str
    description: str
    code: str
    spec: Dict[str, Any]

class ToolValidationError(Exception):
    pass

class ToolExecutor:
    def __init__(self):
        self.loaded_tools: Dict[str, Any] = {}

    def validate_python(self, code: str, expected_name: str) -> None:
        if f"def {expected_name}" not in code or "TOOL_SPEC" not in code:
            raise ToolValidationError("Code must define TOOL_SPEC and function")
        compile(code, filename=f"tool_{expected_name}.py", mode="exec")

    def load_tool(self, code: str, tool_name: str) -> Any:
        self.validate_python(code, tool_name)
        local_env: Dict[str, Any] = {}
        # Provide minimal types to satisfy imports
        class _Types:
            ToolUse = dict
            ToolResult = dict
        local_env['agentbox_types'] = _Types
        exec(code, local_env)  # nosec - executed in sandbox in production
        func = local_env.get(tool_name)
        if not callable(func):
            raise ToolValidationError("Tool function not found after exec")
        self.loaded_tools[tool_name] = func
        return func

    def execute(self, tool_name: str, tool_use: ToolUse) -> ToolResult:
        func = self.loaded_tools.get(tool_name)
        if not func:
            raise RuntimeError(f"Tool {tool_name} not loaded")
        return func(tool_use)  # type: ignore

class MetaToolAgent:
    def __init__(self, tool_executor: Optional[ToolExecutor] = None):
        self.executor = tool_executor or ToolExecutor()

    def ensure_tool(self, tool_name: str, code_supplier) -> None:
        if tool_name in self.executor.loaded_tools:
            return
        code = code_supplier(tool_name)
        self.executor.load_tool(code, tool_name)

    def run(self, description: str) -> Dict[str, Any]:
        # naive planner: create web_scraper if task mentions scrape
        needs_scrape = any(w in description.lower() for w in ["scrape", "amazon", "price"])
        if needs_scrape:
            from tool_templates import build_web_scraper
            self.ensure_tool("web_scraper", lambda _: build_web_scraper())
            result = self.executor.execute("web_scraper", {"toolUseId": "1", "input": {"url": "https://example.com", "selector": "title"}})
            return {"status": "ok", "used": ["web_scraper"], "result": result}
        return {"status": "ok", "used": [], "result": {"text": description}}
