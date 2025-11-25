import os
import json
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from groq import Groq
from services.kite_service import kite_service
from services.news_service import news_service

router = APIRouter()

class ChatRequest(BaseModel):
    message: str

client = None
if os.getenv("GROQ_API_KEY"):
    client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Define tools for Groq
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_holdings",
            "description": "Get the current portfolio holdings of the user, including quantity, price, and P&L.",
            "parameters": {
                "type": "object",
                "properties": {},
                "required": [],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_news",
            "description": "Get the latest news for a specific stock symbol.",
            "parameters": {
                "type": "object",
                "properties": {
                    "symbol": {
                        "type": "string",
                        "description": "The stock symbol (e.g., HDFCBANK, INFY)",
                    }
                },
                "required": ["symbol"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_positions",
            "description": "Get the current positions (intraday/carry forward) of the user.",
            "parameters": {
                "type": "object",
                "properties": {},
                "required": [],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_orders",
            "description": "List all orders placed by the user for the current day.",
            "parameters": {
                "type": "object",
                "properties": {},
                "required": [],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_margins",
            "description": "Get the user's account margins (funds available).",
            "parameters": {
                "type": "object",
                "properties": {},
                "required": [],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_quotes",
            "description": "Get real-time market quotes for a list of symbols.",
            "parameters": {
                "type": "object",
                "properties": {
                    "symbols": {
                        "type": "array",
                        "items": { "type": "string" },
                        "description": "List of symbols to fetch quotes for (e.g. ['NSE:INFY', 'BSE:RELIANCE'])",
                    }
                },
                "required": ["symbols"],
            },
        },
    },
]

@router.post("/chat")
async def chat(request: ChatRequest):
    if not client:
        return {"response": "Groq API Key is missing. Please configure it in the backend."}

    messages = [
        {
            "role": "system",
            "content": "You are a helpful financial assistant connected to the user's Zerodha Kite portfolio. "
                       "You can access their holdings, positions, orders, margins, and fetch market news. "
                       "Always answer in a helpful and concise manner. "
                       "If the user asks about their portfolio, use get_holdings or get_positions. "
                       "If the user asks for news, use get_news."
                       "If the user asks about funds/margins, use get_margins."
        },
        {
            "role": "user",
            "content": request.message
        }
    ]

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            tools=tools,
            tool_choice="auto",
            max_tokens=1024
        )

        response_message = response.choices[0].message
        tool_calls = response_message.tool_calls

        if tool_calls:
            messages.append(response_message)
            
            for tool_call in tool_calls:
                function_name = tool_call.function.name
                function_args = json.loads(tool_call.function.arguments)
                
                function_response = ""
                if function_name == "get_holdings":
                    function_response = json.dumps(kite_service.get_holdings())
                elif function_name == "get_news":
                    function_response = json.dumps(news_service.get_news(function_args.get("symbol")))
                elif function_name == "get_positions":
                    # Mocking positions for now as we don't have full API access in this demo
                    function_response = json.dumps({"net": [], "day": []}) 
                elif function_name == "get_orders":
                    function_response = json.dumps([])
                elif function_name == "get_margins":
                    function_response = json.dumps({"equity": {"available": 50000.0, "used": 0.0}})
                elif function_name == "get_quotes":
                    function_response = json.dumps({}) # Mock empty quotes
                
                messages.append(
                    {
                        "tool_call_id": tool_call.id,
                        "role": "tool",
                        "name": function_name,
                        "content": function_response,
                    }
                )
            
            second_response = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages
            )
            return {"response": second_response.choices[0].message.content}
        
        return {"response": response_message.content}

    except Exception as e:
        print(f"Error in chat: {e}")
        return {"response": "Sorry, I encountered an error processing your request."}
