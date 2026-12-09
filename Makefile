# Load project settings from .env when the file exists.
-include .env

# Pass Make variables, including those from .env, to recipe commands.
export

PYTHON ?= python
HOST ?= 127.0.0.1
PORT ?= 8000

.PHONY: help install run ollama-list ollama-pull check

help:
	@echo "Circuit Scout commands:"
	@echo "  make install      Install Python packages"
	@echo "  make run          Start the website and FastAPI backend"
	@echo "  make ollama-list  Check installed Ollama models"
	@echo "  make ollama-pull  Download qwen3:4b"
	@echo "  make check        Check Python syntax"

install:
	$(PYTHON) -m pip install -r requirements.txt

run:
	$(PYTHON) -m uvicorn backend:app --reload --host $(HOST) --port $(PORT)

ollama-list:
	ollama list

ollama-pull:
	ollama pull qwen3:4b

check:
	$(PYTHON) -m py_compile backend.py
