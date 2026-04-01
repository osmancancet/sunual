from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.api.presentations import router as presentations_router
from app.api.generate import router as generate_router
from app.api.stream import router as stream_router

app = FastAPI(
    title="SunuProje API",
    description="Dinamik Stratejik Sunum İşletim Sistemi - Backend API",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(presentations_router)
app.include_router(generate_router)
app.include_router(stream_router)


@app.get("/")
async def root():
    return {
        "service": "SunuProje API",
        "version": "0.1.0",
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "sunuproje-api",
        "models": {
            "gpt4o": bool(settings.openai_api_key),
            "gemini": bool(settings.google_api_key),
        },
    }
