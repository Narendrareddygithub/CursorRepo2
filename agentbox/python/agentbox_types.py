from typing import TypedDict, Any, List, Dict, Literal

Status = Literal["success", "error"]

class ToolContent(TypedDict, total=False):
    text: str
    json: Any

class ToolResult(TypedDict):
    toolUseId: str
    status: Status
    content: List[ToolContent]

class ToolUse(TypedDict):
    toolUseId: str
    input: Dict[str, Any]
