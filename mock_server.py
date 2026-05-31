import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
import time

app = FastAPI(
    title="Mock AetherAgent Service",
    description="Mock FastAPI backend for testing and integrating AetherAgent Console.",
    version="1.0.0"
)

# -------------------------------------------------------------
# CRITICAL: CORS Configuration
# Without these middlewares, web browsers executing client-side
# scripts from other hosts (like localhost:5173 or Vercel)
# will block request fetch connections.
# -------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request schema matching the template in the UI
class AgentRequest(BaseModel):
    message: str
    thread_id: str
    metadata: Optional[Dict[str, Any]] = None

# Response schema returned to the client
class AgentResponse(BaseModel):
    response: str
    thread_id: str
    latency_ms: float
    steps: List[str]
    metadata: Dict[str, Any]

# 1. Health check endpoint (Root)
@app.get("/")
def read_root():
    return {
        "status": "healthy",
        "engine": "FastAPI Mock Agent",
        "version": "1.0.0",
        "timestamp": time.time()
    }

# 2. Advanced health check endpoint
@app.get("/health")
def read_health():
    return {
        "status": "online",
        "uptime_seconds": 1240,
        "database": "connected",
        "llm_provider": "operational"
    }

# 3. Agent POST Chat endpoint
@app.post("/chat", response_model=AgentResponse)
async def chat_endpoint(req: AgentRequest):
    start_time = time.time()
    
    # Simulate processing delay
    time.sleep(0.4)
    
    query = req.message.strip().lower()
    
    # Initialize response text
    reply = ""
    steps = ["planning", "retrieval"]

    # Match queries for dynamic behavior simulations
    if "hello" in query or "hi" in query:
        reply = f"Hello! 👋 I am the mock agent pipeline. I successfully received your request for Thread ID: `{req.thread_id}`."
        steps.append("formulate_answer")
    elif "tool" in query:
        reply = "I have the following tools enabled in my environment:\n1. **Web Search**: Queries Google and Bing index.\n2. **Database Reader**: Pulls records from SQLite.\n3. **Python Executor**: Evaluates math operations securely."
        steps.append("tool_call")
        steps.append("formulate_answer")
    elif "code" in query:
        reply = "Here is a clean Python sample demonstrating how to enable CORS in your FastAPI app:\n\n```python\nfrom fastapi import FastAPI\nfrom fastapi.middleware.cors import CORSMiddleware\n\napp = FastAPI()\n\napp.add_middleware(\n    CORSMiddleware,\n    allow_origins=[\"*\"], # Or specific hosts like vercel domain\n    allow_credentials=True,\n    allow_methods=[\"*\"],\n    allow_headers=[\"*\"],\n)\n```"
        steps.append("code_generation")
        steps.append("formulate_answer")
    elif "error" in query:
        raise HTTPException(status_code=500, detail="Simulated Internal Server Pipeline Error triggered by user.")
    else:
        reply = f"Thank you for your message: \"{req.message}\". This pipeline is working on Thread `{req.thread_id}`. Ask me about **tools**, **code**, or trigger an **error** to test diagnostics!"
        steps.append("formulate_answer")

    end_time = time.time()
    latency_ms = round((end_time - start_time) * 1000, 2)

    return AgentResponse(
        response=reply,
        thread_id=req.thread_id,
        latency_ms=latency_ms,
        steps=steps,
        metadata={
            "model": "gemini-1.5-pro-mocked",
            "prompt_tokens": 120,
            "completion_tokens": len(reply.split()),
            "total_tokens": 120 + len(reply.split()),
            "environment": "development"
        }
    )

if __name__ == "__main__":
    print("Starting Mock FastAPI Server on http://localhost:8000")
    print("Press Ctrl+C to stop.")
    uvicorn.run(app, host="0.0.0.0", port=8000)
