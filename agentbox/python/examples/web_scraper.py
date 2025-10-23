from typing import Any
from agentbox_types import ToolUse, ToolResult

TOOL_SPEC = {
    "name": "web_scraper",
    "description": "Scrapes a webpage and returns text content for elements matching a CSS selector.",
    "input_schema": {
        "type": "object",
        "properties": {
            "url": {"type": "string", "description": "URL to fetch"},
            "css_selector": {"type": "string", "description": "CSS selector to extract"}
        },
        "required": ["url", "css_selector"]
    }
}

def web_scraper(tool_use: ToolUse, **kwargs: Any) -> ToolResult:
    tool_use_id = tool_use["toolUseId"]
    url = tool_use["input"]["url"]
    css_selector = tool_use["input"]["css_selector"]

    import requests
    from bs4 import BeautifulSoup

    resp = requests.get(url, timeout=30)
    resp.raise_for_status()
    soup = BeautifulSoup(resp.text, "html.parser")
    texts = [el.get_text(strip=True) for el in soup.select(css_selector)]

    return {
        "toolUseId": tool_use_id,
        "status": "success",
        "content": [{"json": texts}],
    }
