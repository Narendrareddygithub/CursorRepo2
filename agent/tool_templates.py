from textwrap import dedent

def build_web_scraper() -> str:
    return dedent(
        '''
        from typing import Any
        from agentbox_types import ToolUse, ToolResult
        import requests
        from bs4 import BeautifulSoup

        TOOL_SPEC = {
            "name": "web_scraper",
            "description": "Scrapes web pages using requests and BeautifulSoup",
            "input_schema": {
                "type": "object",
                "properties": {
                    "url": {"type": "string", "description": "URL to fetch"},
                    "selector": {"type": "string", "description": "CSS selector to extract", "default": "body"}
                },
                "required": ["url"]
            }
        }

        def web_scraper(tool_use: ToolUse, **kwargs: Any) -> ToolResult:
            tool_use_id = tool_use["toolUseId"]
            url = str(tool_use["input"].get("url"))
            selector = str(tool_use["input"].get("selector", "body"))

            resp = requests.get(url, timeout=15)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.text, 'html.parser')
            el = soup.select_one(selector)
            text = el.get_text(strip=True) if el else soup.get_text(strip=True)[:500]

            return {
                "toolUseId": tool_use_id,
                "status": "success",
                "content": [{"text": text}]
            }
        '''
    )
