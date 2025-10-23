// Constants for AgentBox system

export const TOOL_TEMPLATE = `
from typing import Any
from agentbox_types import ToolUse, ToolResult

TOOL_SPEC = {
    "name": "{tool_name}",
    "description": "{tool_description}",
    "input_schema": {
        "type": "object",
        "properties": {input_schema},
        "required": {required_params}
    }
}

def {tool_name}(tool_use: ToolUse, **kwargs: Any) -> ToolResult:
    """
    {tool_description}
    """
    tool_use_id = tool_use["toolUseId"]
    
    # Extract inputs
    {input_extraction}
    
    try:
        # Tool implementation
        {tool_implementation}
        
        return {
            "toolUseId": tool_use_id,
            "status": "success",
            "content": [{"text": result_text}]
        }
    except Exception as e:
        return {
            "toolUseId": tool_use_id,
            "status": "error",
            "content": [{"text": f"Error: {str(e)}"}]
        }
`;

export const META_TOOLING_SYSTEM_PROMPT = `
You are an AI agent with meta-tooling capabilities. Your unique ability is to CREATE new tools when you need them.

CORE PRINCIPLE:
- You start with ONE tool: tool_creator
- When you encounter a task that requires a capability you don't have, you CREATE that tool
- Once created, the tool is saved to your library and available for all future tasks

TOOL CREATION GUIDELINES:
1. Before creating a tool, check if a similar tool exists in your library
2. Design tools to be reusable (parameterized, not task-specific)
3. Follow the standard tool template structure
4. Test the tool after creation
5. Name tools descriptively (e.g., web_scraper, csv_analyzer)

TASK EXECUTION FLOW:
1. Analyze the task
2. Identify required capabilities
3. Check tool library for existing tools
4. Create missing tools using tool_creator
5. Execute tools to complete task
6. Return results

Remember: Every tool you create makes you more capable for future tasks. Build general-purpose tools that can be reused.
`;

export const GEMINI_FUNCTION_DEFINITIONS = {
  tool_creator: {
    name: "tool_creator",
    description: "Creates a new custom tool for future use. Use this when you need a capability that doesn't exist in the current tool library.",
    parameters: {
      type: "object",
      properties: {
        tool_name: {
          type: "string",
          description: "Unique name for the tool (snake_case)"
        },
        tool_description: {
          type: "string",
          description: "Clear description of what the tool does"
        },
        input_parameters: {
          type: "array",
          description: "List of input parameters the tool needs",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              type: { type: "string" },
              description: { type: "string" }
            }
          }
        },
        implementation_plan: {
          type: "string",
          description: "Step-by-step plan for implementing the tool logic"
        }
      },
      required: ["tool_name", "tool_description", "input_parameters", "implementation_plan"]
    }
  }
};

export const EXAMPLE_TASKS = [
  {
    title: "Web Scraping",
    description: "Scrape product prices from Amazon for 'wireless headphones' and save to CSV",
    category: "Data Collection"
  },
  {
    title: "Data Analysis",
    description: "Download a dataset from a URL and create visualizations",
    category: "Data Science"
  },
  {
    title: "File Processing",
    description: "Process all images in a folder, resize them, and add watermarks",
    category: "Media Processing"
  },
  {
    title: "API Integration",
    description: "Fetch weather data for multiple cities and create a summary report",
    category: "API Integration"
  },
  {
    title: "Text Processing",
    description: "Analyze sentiment of customer reviews and generate insights",
    category: "NLP"
  }
];

export const SANDBOX_CONFIGS = {
  small: {
    cpu: 1,
    memory: 2,
    timeout: 3600, // 1 hour
    description: "Basic tasks, 2GB RAM"
  },
  medium: {
    cpu: 2,
    memory: 4,
    timeout: 14400, // 4 hours
    description: "Complex tasks, 4GB RAM"
  },
  large: {
    cpu: 4,
    memory: 8,
    timeout: 28800, // 8 hours
    description: "Heavy processing, 8GB RAM"
  }
};