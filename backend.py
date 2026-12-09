"""Serve the browser app and relay grounded recommendations from local Ollama."""
import json
import os
from urllib.parse import urlsplit
from pathlib import Path

import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

app = FastAPI()


class Device(BaseModel):
    name: str
    price: int | None
    specs: list[str]


class Request(BaseModel):
    request: str = Field(max_length=500)
    devices: list[Device] = Field(min_length=1, max_length=6)


@app.post("/api/recommend")
async def recommend(body: Request):
    async def fragments():
        payload = {
            "model": "qwen3:4b",
            "think": False,
            "stream": True,
            "options": {"num_predict": 110},
            "system": "Act as a concise electronics shopping assistant. Use only the supplied matching catalog records. Reply with at most three short bullet points, then one short sentence explaining the best fit. Do not narrate your analysis, repeat the request, mention the prompt, or reveal private reasoning. Never invent a price, product, link, or specification. Prices are reference INR. Prices are reference INR. Output only final answer, under 55 words. Do not write reasoning or narration. Output the three products as compact bullets with price and one specification each, then one short recommendation sentence.",
            "prompt": body.model_dump_json(),
        }
        try:
            async with httpx.AsyncClient(timeout=120, trust_env=False) as client:
                async with client.stream("POST", "http://127.0.0.1:11434/api/generate", json=payload) as response:
                    response.raise_for_status()
                    async for line in response.aiter_lines():
                        if not line:
                            continue
                        chunk = json.loads(line)
                        if chunk.get("error"):
                            break
                        yield chunk.get("response", "")
                        if chunk.get("done"):
                            return
            yield " Model stream ended early. Your catalog matches are still available."
        except (httpx.HTTPError, ValueError):
            yield "Local Qwen is unavailable. Start Ollama and check that qwen3:4b is installed. Your catalog matches are still available."

    return StreamingResponse(fragments(), media_type="text/plain")


@app.get("/api/shop")
async def shop(q: str = Query(min_length=1, max_length=800)):
    key = os.getenv("SERPAPI_KEY")
    if not key:
        raise HTTPException(503, "Set SERPAPI_KEY in the terminal that starts FastAPI.")
    try:
        async with httpx.AsyncClient(timeout=35) as client:
            result = await client.get("https://serpapi.com/search.json", params={
                "engine": "google_shopping", "q": q, "gl": "in", "hl": "en",
                "google_domain": "google.co.in", "location": "India", "api_key": key,
            })
            result.raise_for_status()
            data = result.json()
    except (httpx.HTTPError, ValueError):
        raise HTTPException(502, "Shopping search failed. Check the API key, quota and internet connection.")
    if data.get("error"):
        raise HTTPException(502, "The shopping provider could not complete this search.")
    listings = []
    for item in data.get("shopping_results", []):
        link = item.get("product_link") or item.get("link") or ""
        photo = item.get("thumbnail") or ""
        if not all(urlsplit(url).scheme == "https" for url in (link, photo)):
            continue
        price = item.get("extracted_price")
        if not isinstance(price, (float, int)) or not any(symbol in str(item.get("price")) for symbol in ("₹","INR","Rs")):
            continue
        listings.append(dict(name=item.get("title",""), price=price, photo=photo, url=link,
                             store=item.get("source",""), description=item.get("snippet","")))
    return listings


app.mount("/", StaticFiles(directory=Path(__file__).parent / "dist", html=True), name="web")
