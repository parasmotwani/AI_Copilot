from fastapi import FastAPI
from pydantic import BaseModel
from dotenv import load_dotenv
from typing import Optional
from fastapi.middleware.cors import CORSMiddleware

import os
import httpx

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class CodeRequest(BaseModel):
    code: str
    context: Optional[str] = None
    prompt: Optional[str] = None

class ResultResponse(BaseModel):
    result: str

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"

async def gemini_query(prompt: str) -> str:
    if not GEMINI_API_KEY:
        return "[Error]: No Gemini API key set"
    
    headers = {
        "Content-Type": "application/json"  
    }
    params = {"key": GEMINI_API_KEY}
    payload = {
        "contents": [{"parts": [{"text": prompt}]}]
    }
    async with httpx.AsyncClient() as client:
        try:
            resp = await client.post(
                GEMINI_API_URL,
                headers=headers,
                params=params,
                json=payload,
                timeout=45,
            )
            data = resp.json()  
            print("Gemini API response:", data)

            # Defensive parsing in case Gemini changes response structure
            candidates = data.get("candidates", [])
            if not candidates or "content" not in candidates[0]:
                return "[Error]: Unexpected Gemini response structure"
            parts = candidates[0]["content"].get("parts", [])
            if not parts or "text" not in parts[0]:
                return "[Error]: Unexpected Gemini response structure"
            return parts[0]["text"]
        except Exception as e:
            return f"[Error]: {str(e)}"

@app.post("/explain", response_model=ResultResponse)
async def explain_code(req: CodeRequest):
    print('=== /explain endpoint hit! ===')
    prompt = (
        f"Explain the following code line by line and step by step assuming the person does not know anything and possesses no knowledge:\n{req.code}\n"
        f"For context, the full code is:\n{req.context}"

    )
    result = await gemini_query(prompt)
    return {"result": result}

@app.post("/generate_tests", response_model=ResultResponse)
async def generate_test(req: CodeRequest):
    prompt = (
        f"Write unit tests for the following code. Give ONLY the code (NO markdown, NO explanation). {req.code}\n"
        f"For context, the full code is:\n{req.context}"
    )
    result = await gemini_query(prompt)
    return {"result": result}

@app.post("/fix", response_model=ResultResponse)
async def fix_code(req: CodeRequest):
    prompt = (
        f"Fix the following code and return ONLY the corrected code, with NO explanations or markdown(use tree of thoughts to come to the best possible conclusion):\n{req.code}\n"
        f"For context, the full code is:\n{req.context}"
    )
    result = await gemini_query(prompt)
    return {"result": result}

@app.post("/complete", response_model=ResultResponse)
async def complete_code(req: CodeRequest):
    prompt = (
        f"Complete the following incomplete code give ONLY the code, with NO explanations or markdown:\n{req.code}\n"
        f"For context, the full code is:\n{req.context}"
    )
    result = await gemini_query(prompt)
    return {"result": result}
