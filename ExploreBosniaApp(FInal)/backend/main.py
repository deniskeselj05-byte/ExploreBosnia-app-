from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
import json
import re
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

GROQ_API_KEY = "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"

client = Groq(api_key=GROQ_API_KEY)

class PromptRequest(BaseModel):
    prompt: str

def clean_json(text):
    text = re.sub(r'```json\s*', '', text)
    text = re.sub(r'```\s*', '', text)
    start = text.find('{')
    end = text.rfind('}')
    if start != -1 and end != -1:
        text = text[start:end+1]
    text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]', '', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def get_fallback_destinations():
    return [
        {
            "name": "Konjic - Boračko Lake",
            "coordinates": [17.9606, 43.6542],
            "match_percent": 90,
            "description": "Konjic is a town in Herzegovina, known for Boračko Lake, a glacial lake surrounded by pine forests. Perfect for nature lovers.",
            "history": ["Tito's Bunker", "Old Stone Bridge", "Stećci"],
            "nature": ["Boračko Lake", "Neretva River", "Pine forests"],
            "accommodation": "Villa Lake (€120), Hotel Konjic (€95)",
            "budget_status": "Good value for nature lovers",
            "verdict": "Perfect for nature and outdoor enthusiasts."
        },
        {
            "name": "Jajce - Pliva Lakes",
            "coordinates": [17.2698, 44.3421],
            "match_percent": 85,
            "description": "Jajce is a historic town with a waterfall in the center. The Pliva lakes and medieval fortress are must-see attractions.",
            "history": ["Pliva Waterfall", "Jajce Fortress", "Catacombs"],
            "nature": ["Pliva Lakes", "Watermills", "Wildlife"],
            "accommodation": "Hotel Pliva (€75), Hostel Jajce (€30)",
            "budget_status": "Very affordable",
            "verdict": "Great for budget travelers."
        },
        {
            "name": "Blagaj - Vrelo Bune",
            "coordinates": [17.8905, 43.2592],
            "match_percent": 80,
            "description": "Blagaj is a peaceful village at the source of the Buna river, famous for the Dervish monastery and crystal clear water.",
            "history": ["Dervish Monastery", "Old Town", "Roman remains"],
            "nature": ["Vrelo Bune", "Buna River", "Canyons"],
            "accommodation": "Guesthouse Blagaj (€40), Hotel Buna (€55)",
            "budget_status": "Very affordable",
            "verdict": "Perfect for peace and nature lovers."
        }
    ]

@app.post("/api/explore")
async def explore(request: PromptRequest):
    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": """You are an AI travel guide for Bosnia and Herzegovina.

CRITICAL INSTRUCTION: The JSON response MUST NOT contain an "image" field. NEVER include "image" in the JSON.

Based on the user's request, suggest 3 different cities in Bosnia.

Rules:
1. The cities MUST be different for each request.
2. Choose cities based on what the user is looking for.
3. Return ONLY JSON. No other text.

Examples:
- User: "I want nature" → Konjic, Jajce, Blidinje
- User: "I want history" → Mostar, Travnik, Počitelj
- User: "I want budget" → Jajce, Banja Luka, Tuzla
- User: "I want luxury" → Sarajevo, Mostar, Banja Luka
- User: "I want hotel in Sarajevo" → 3 hotels in Sarajevo (use hotel names as "name", addresses as "description", prices as "budget_status")

Format: {"matches": [{"name": "", "coordinates": [lng, lat], "match_percent": 0-100,
"description": "Detailed description",
"history": ["site1", "site2", "site3"],
"nature": ["attraction1", "attraction2", "attraction3"],
"accommodation": "Options with prices",
"budget_status": "Budget analysis",
"verdict": "Why this place"}]}
Return valid JSON only. NO "image" field."""},
                {"role": "user", "content": request.prompt}
            ],
            temperature=0.9,
            max_tokens=800
        )
        
        ai_response = response.choices[0].message.content
        print("Raw AI response (first 300 chars):", ai_response[:300])
        
        cleaned = clean_json(ai_response)
        print("Cleaned (first 300 chars):", cleaned[:300])
        
        data = json.loads(cleaned)
        
        if not data.get('matches') or len(data['matches']) == 0:
            return {"matches": get_fallback_destinations()}
        
        return data
        
    except json.JSONDecodeError as e:
        print(f"JSON Error: {e}")
        return {"matches": get_fallback_destinations()}
    except Exception as e:
        print(f"Error: {e}")
        return {"matches": get_fallback_destinations()}

@app.get("/")
async def root():
    return {"message": "ExploreBosnia API is running!"}

@app.get("/health")
async def health():
    return {"status": "healthy"}