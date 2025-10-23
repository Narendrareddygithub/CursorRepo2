from __future__ import annotations
from typing import Any, Dict
import json
import textwrap
from agentbox_types import ToolUse, ToolResult

TOOL_SPEC = {
    "name": "tool_creator",
    "description": "Creates a new custom tool using a provided template and saves it.",
    "input_schema": {
        "type": "object",
        "properties": {
            "tool_name": {"type": "string"},
            "tool_description": {"type": "string"},
            "input_schema": {"type": "object"},
            "tool_docstring": {"type": "string"},
            "input_extraction": {"type": "string"},
            "tool_implementation": {"type": "string"},
        },
        "required": [
            "tool_name",
            "tool_description",
            "input_schema",
            "tool_docstring",
            "input_extraction",
            "tool_implementation",
        ],
    },
}


def tool_creator(tool_use: ToolUse, **kwargs: Any) -> ToolResult:
    tool_use_id = tool_use["toolUseId"]
    data = tool_use["input"]
    tool_name = data["tool_name"]
    tool_description = data["tool_description"]
    input_schema = data["input_schema"]
    tool_docstring = data["tool_docstring"]
    input_extraction = data["input_extraction"]
    tool_implementation = data["tool_implementation"]

    from pathlib import Path

    template = Path(__file__).resolve().parents[1] / "templates" / "tool_template.py"
    template_str = template.read_text()

    rendered = template_str.format(
        tool_name=tool_name,
        tool_description=tool_description,
        input_schema=json.dumps(input_schema, indent=2),
        tool_docstring=textwrap.indent(tool_docstring, ""),
        input_extraction=textwrap.indent(input_extraction, ""),
        tool_implementation=textwrap.indent(tool_implementation, ""),
    )

    tools_dir = Path("/agentbox/tools")
    tools_dir.mkdir(parents=True, exist_ok=True)
    file_path = tools_dir / f"{tool_name}.py"
    file_path.write_text(rendered)

    return {
        "toolUseId": tool_use_id,
        "status": "success",
        "content": [{"text": f"Created tool {tool_name} at {str(file_path)}"}],
    }
