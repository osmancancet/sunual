"""
SSE Streaming services for GPT-4o and Gemini 1.5 Pro.

Her iki modelden gelen chunk'ları standart SSE formatında
(data: {"text": "..."}) frontend'e ileten wrapper fonksiyonları.
"""

import json
import logging
from typing import AsyncGenerator

from app.config import settings

logger = logging.getLogger(__name__)

# ── Standart SSE Chunk Formatı ──────────────────────────────────────────────

def sse_event(text: str, event: str = "chunk") -> str:
    """Tek bir SSE event satırı üretir: data: {"text": "..."}\n\n"""
    payload = json.dumps({"text": text}, ensure_ascii=False)
    return f"event: {event}\ndata: {payload}\n\n"


def sse_error(message: str) -> str:
    """Hata durumunda SSE error event'i."""
    payload = json.dumps({"error": message}, ensure_ascii=False)
    return f"event: error\ndata: {payload}\n\n"


def sse_done() -> str:
    """Stream tamamlandığında gönderilen son event."""
    return "event: done\ndata: {}\n\n"


# ── GPT-4o Streaming ────────────────────────────────────────────────────────

async def stream_gpt4o(
    prompt: str,
    system_prompt: str | None = None,
    temperature: float = 0.7,
    max_tokens: int = 4096,
) -> AsyncGenerator[str, None]:
    """
    OpenAI GPT-4o ile SSE streaming.
    openai.chat.completions.create({ stream: true }) yapısı.
    """
    if not settings.openai_api_key:
        yield sse_error("OpenAI API anahtarı yapılandırılmamış. .env dosyasına OPENAI_API_KEY ekleyin.")
        yield sse_done()
        return

    try:
        from openai import AsyncOpenAI

        client = AsyncOpenAI(api_key=settings.openai_api_key)

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        stream = await client.chat.completions.create(
            model="gpt-4o",
            messages=messages,
            stream=True,
            temperature=temperature,
            max_tokens=max_tokens,
        )

        async for chunk in stream:
            choice = chunk.choices[0] if chunk.choices else None
            if choice and choice.delta and choice.delta.content:
                yield sse_event(choice.delta.content)

        yield sse_done()

    except Exception as e:
        logger.exception("GPT-4o streaming hatası")
        yield sse_error(f"GPT-4o hatası: {str(e)}")
        yield sse_done()


# ── Gemini 1.5 Pro Streaming ────────────────────────────────────────────────

async def stream_gemini(
    prompt: str,
    system_prompt: str | None = None,
    temperature: float = 0.7,
    max_tokens: int = 4096,
) -> AsyncGenerator[str, None]:
    """
    Google Gemini 2.0 Flash ile SSE streaming.
    Yeni google-genai SDK kullanılıyor (google.generativeai deprecated).
    """
    if not settings.google_api_key:
        yield sse_error("Google API anahtarı yapılandırılmamış. .env dosyasına GOOGLE_API_KEY ekleyin.")
        yield sse_done()
        return

    try:
        from google import genai
        from google.genai import types as genai_types

        client = genai.Client(api_key=settings.google_api_key)

        config = genai_types.GenerateContentConfig(
            temperature=temperature,
            max_output_tokens=max_tokens,
            system_instruction=system_prompt,
        )

        # Yeni SDK native async streaming destekliyor
        async for chunk in client.aio.models.generate_content_stream(
            model="gemini-2.0-flash",
            contents=prompt,
            config=config,
        ):
            if chunk.text:
                yield sse_event(chunk.text)

        yield sse_done()

    except Exception as e:
        logger.exception("Gemini streaming hatası")
        yield sse_error(f"Gemini hatası: {str(e)}")
        yield sse_done()


# ── Birleşik Wrapper ────────────────────────────────────────────────────────

async def stream_ai_response(
    prompt: str,
    model: str = "gpt-4o",
    system_prompt: str | None = None,
    temperature: float = 0.7,
    max_tokens: int = 4096,
) -> AsyncGenerator[str, None]:
    """
    Model seçimine göre uygun streaming fonksiyonunu çağıran
    birleşik wrapper. Frontend bu tek fonksiyonu çağırır.

    model: "gpt-4o" | "gemini-2.0-flash"
    """
    if model == "gemini-2.0-flash":
        async for event in stream_gemini(
            prompt=prompt,
            system_prompt=system_prompt,
            temperature=temperature,
            max_tokens=max_tokens,
        ):
            yield event
    else:
        # Default: GPT-4o
        async for event in stream_gpt4o(
            prompt=prompt,
            system_prompt=system_prompt,
            temperature=temperature,
            max_tokens=max_tokens,
        ):
            yield event
