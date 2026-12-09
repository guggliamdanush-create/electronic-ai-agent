# Phase 6 — Serve and stream with FastAPI

backend.py receives JSON from the browser and sends a POST request to Ollama’s /api/generate endpoint with stream enabled. Ollama sends newline-delimited JSON. FastAPI forwards each response fragment as text. The browser reads the stream and appends fragments below the cards. Changing the search cancels the old browser request.
