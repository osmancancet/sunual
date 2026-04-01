"""SSE Streaming API endpoints for AI chat."""

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.services.llm_stream import stream_ai_response

router = APIRouter(prefix="/api/stream", tags=["stream"])


class StreamRequest(BaseModel):
    prompt: str
    model: str = Field(default="gpt-4o", pattern=r"^(gpt-4o|gemini-2\.0-flash)$")
    system_prompt: str | None = None
    temperature: float = Field(default=0.7, ge=0.0, le=2.0)
    max_tokens: int = Field(default=4096, ge=1, le=16384)
    style: str = "profesyonel"
    slide_count: int = Field(default=5, ge=1, le=20)


# ── Sunum odaklı system prompt builder ──────────────────────────────────────

def build_presentation_system_prompt(style: str, slide_count: int) -> str:
    """Sunum asistanı için system prompt oluşturur."""
    return f"""Sen SunuProje AI asistanısın — profesyonel sunum oluşturma konusunda uzman bir yapay zeka.

Görevin: Kullanıcının sunumuyla ilgili sorularını yanıtlamak, içerik önerileri sunmak ve slayt yapıları oluşturmak.

Aktif Ayarlar:
- Sunum Tarzı: {style}
- Hedef Slayt Sayısı: {slide_count}

Kurallar:
1. Her zaman Türkçe yanıt ver.
2. Yanıtlarını markdown formatında ver (başlıklar, listeler, kalın metin).
3. Sunum yapısı önerirken {slide_count} slaytlık bir plan sun.
4. "{style}" tarzına uygun içerik ve tasarım önerileri ver.
5. Kısa, öz ve aksiyon odaklı yanıtlar ver.
6. Kaynak gerektiren iddialar için güven seviyesini belirt."""


@router.post("/chat")
async def stream_chat(req: StreamRequest, request: Request):
    """
    SSE streaming chat endpoint.

    Frontend EventSource veya fetch ile bağlanır.
    Her chunk `data: {"text": "..."}` formatında gelir.
    Stream sonunda `event: done` gönderilir.
    Hata durumunda `event: error` gönderilir.
    """
    system_prompt = req.system_prompt or build_presentation_system_prompt(
        style=req.style,
        slide_count=req.slide_count,
    )

    async def event_generator():
        async for event in stream_ai_response(
            prompt=req.prompt,
            model=req.model,
            system_prompt=system_prompt,
            temperature=req.temperature,
            max_tokens=req.max_tokens,
        ):
            # Client disconnect kontrolü
            if await request.is_disconnected():
                break
            yield event

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/models")
async def available_models():
    """Hangi modellerin kullanılabilir olduğunu döner."""
    from app.config import settings

    return {
        "models": [
            {
                "id": "gpt-4o",
                "name": "GPT-4o",
                "provider": "OpenAI",
                "available": bool(settings.openai_api_key),
            },
            {
                "id": "gemini-2.0-flash",
                "name": "Gemini 2.0 Flash",
                "provider": "Google",
                "available": bool(settings.google_api_key),
            },
        ]
    }
