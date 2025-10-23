from typing import Any

TOOL_SPEC = {
    "name": "{tool_name}",
    "description": "{tool_description}",
    "input_schema": {input_schema}
}

def {tool_name}(tool_use: dict, **kwargs: Any) -> dict:
    """
    {tool_docstring}
    """
    tool_use_id = tool_use.get("toolUseId", "")
    # Extract inputs
    {input_extraction}

    # Tool logic
    {tool_implementation}

    # Return result
    return {
        "toolUseId": tool_use_id,
        "status": "success",
        "content": [{{"text": str(result_text)}}],
    }
