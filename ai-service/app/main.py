"""Blueprint AI Service - Generates advanced system prompts using AI models."""

import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import generate

load_dotenv()

app = FastAPI(
    title="Blueprint AI Service",
    description="AI-powered system prompt generator",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        os.getenv("FRONTEND_URL", "http://localhost:3000"),
        "http://localhost:4000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(generate.router, prefix="/generate", tags=["generate"])


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "blueprint-ai-service"}