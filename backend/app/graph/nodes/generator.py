"""Generator node: creates slide content using LLM."""

import json
import uuid

from app.graph.state import PipelineState
from app.config import settings


async def generate(state: PipelineState) -> dict:
    """
    Generator node.
    Sprint 1: Template-based generation.
    LLM entegrasyonu API key mevcut olduğunda aktif olacak.
    """
    prompt = state["prompt"]
    slide_count = state["slide_count"]
    style = state["style"]
    source_nodes = state["source_nodes"]

    # Collect source node IDs for referencing
    source_ids = [sn["id"] for sn in source_nodes]

    # Try LLM generation — GPT-4o first, Gemini second, template fallback
    if settings.openai_api_key:
        try:
            return await _generate_with_llm(prompt, slide_count, style, source_ids)
        except Exception:
            pass

    if settings.google_api_key:
        try:
            return await _generate_with_gemini(prompt, slide_count, style, source_ids)
        except Exception:
            pass

    # Fallback: template-based generation
    return _generate_template(prompt, slide_count, style, source_ids)


def _generate_template(
    prompt: str, slide_count: int, style: str, source_ids: list[str]
) -> dict:
    """Template-based slide generation (no LLM needed)."""

    slides = []

    # Title slide
    slides.append({
        "id": str(uuid.uuid4()),
        "order": 0,
        "elements": [
            {
                "id": str(uuid.uuid4()),
                "type": "text",
                "position": {"x": 80, "y": 160},
                "size": {"width": 800, "height": 100},
                "rotation": 0,
                "opacity": 1,
                "z_index": 1,
                "locked": False,
                "content": {
                    "text": prompt[:80],
                    "fontSize": 48,
                    "fontFamily": "system-ui, sans-serif",
                    "fontWeight": "bold",
                    "fontStyle": "normal",
                    "textAlign": "left",
                    "color": "#ffffff",
                    "lineHeight": 1.2,
                },
                "source_node_ids": source_ids[:1] if source_ids else [],
                "confidence_level": "high",
            },
            {
                "id": str(uuid.uuid4()),
                "type": "text",
                "position": {"x": 80, "y": 280},
                "size": {"width": 600, "height": 50},
                "rotation": 0,
                "opacity": 0.7,
                "z_index": 2,
                "locked": False,
                "content": {
                    "text": "AI tarafından oluşturuldu — RAG destekli",
                    "fontSize": 18,
                    "fontFamily": "system-ui, sans-serif",
                    "fontWeight": "normal",
                    "fontStyle": "italic",
                    "textAlign": "left",
                    "color": "#a5b4fc",
                    "lineHeight": 1.5,
                },
                "source_node_ids": [],
                "confidence_level": "high",
            },
        ],
        "notes": "Başlık slaytı",
        "importance_score": 1.0,
        "background": {"type": "solid", "value": "#1a1a2e"},
    })

    # Content slides
    topics = _split_into_topics(prompt, slide_count - 2)

    for i, topic in enumerate(topics, start=1):
        slides.append({
            "id": str(uuid.uuid4()),
            "order": i,
            "elements": [
                {
                    "id": str(uuid.uuid4()),
                    "type": "text",
                    "position": {"x": 80, "y": 60},
                    "size": {"width": 800, "height": 60},
                    "rotation": 0,
                    "opacity": 1,
                    "z_index": 1,
                    "locked": False,
                    "content": {
                        "text": topic,
                        "fontSize": 36,
                        "fontFamily": "system-ui, sans-serif",
                        "fontWeight": "bold",
                        "fontStyle": "normal",
                        "textAlign": "left",
                        "color": "#ffffff",
                        "lineHeight": 1.3,
                    },
                    "source_node_ids": source_ids[:1] if source_ids else [],
                    "confidence_level": "high",
                },
                {
                    "id": str(uuid.uuid4()),
                    "type": "text",
                    "position": {"x": 80, "y": 150},
                    "size": {"width": 800, "height": 300},
                    "rotation": 0,
                    "opacity": 1,
                    "z_index": 2,
                    "locked": False,
                    "content": {
                        "text": f"• {topic} hakkında detaylı bilgi\n• Araştırma sonuçları ve veriler\n• Önemli bulgular ve çıkarımlar",
                        "fontSize": 20,
                        "fontFamily": "system-ui, sans-serif",
                        "fontWeight": "normal",
                        "fontStyle": "normal",
                        "textAlign": "left",
                        "color": "#e0e0e0",
                        "lineHeight": 1.8,
                    },
                    "source_node_ids": source_ids,
                    "confidence_level": "medium",
                },
            ],
            "notes": f"İçerik slaytı: {topic}",
            "importance_score": 0.8,
            "background": {"type": "solid", "value": "#1a1a2e"},
        })

    # Conclusion slide
    slides.append({
        "id": str(uuid.uuid4()),
        "order": len(slides),
        "elements": [
            {
                "id": str(uuid.uuid4()),
                "type": "text",
                "position": {"x": 80, "y": 180},
                "size": {"width": 800, "height": 80},
                "rotation": 0,
                "opacity": 1,
                "z_index": 1,
                "locked": False,
                "content": {
                    "text": "Sonuç & Özet",
                    "fontSize": 42,
                    "fontFamily": "system-ui, sans-serif",
                    "fontWeight": "bold",
                    "fontStyle": "normal",
                    "textAlign": "center",
                    "color": "#ffffff",
                    "lineHeight": 1.2,
                },
                "source_node_ids": [],
                "confidence_level": "high",
            },
            {
                "id": str(uuid.uuid4()),
                "type": "text",
                "position": {"x": 80, "y": 280},
                "size": {"width": 800, "height": 100},
                "rotation": 0,
                "opacity": 0.7,
                "z_index": 2,
                "locked": False,
                "content": {
                    "text": f"Bu sunumda '{prompt[:50]}' konusu ele alınmıştır.\nSorularınız için teşekkürler.",
                    "fontSize": 18,
                    "fontFamily": "system-ui, sans-serif",
                    "fontWeight": "normal",
                    "fontStyle": "normal",
                    "textAlign": "center",
                    "color": "#a5b4fc",
                    "lineHeight": 1.6,
                },
                "source_node_ids": source_ids[:1] if source_ids else [],
                "confidence_level": "high",
            },
        ],
        "notes": "Kapanış slaytı",
        "importance_score": 0.9,
        "background": {"type": "solid", "value": "#1a1a2e"},
    })

    raw_content = json.dumps(slides, ensure_ascii=False)
    return {"slides": slides, "raw_content": raw_content}


def _split_into_topics(prompt: str, count: int) -> list[str]:
    """Split prompt into topic headings for content slides."""
    words = prompt.split()
    if len(words) <= 3:
        return [f"{prompt} — Bölüm {i+1}" for i in range(max(1, count))]

    topics = []
    for i in range(max(1, count)):
        topics.append(f"{prompt[:60]} — Bölüm {i+1}")
    return topics


async def _generate_with_llm(
    prompt: str, slide_count: int, style: str, source_ids: list[str]
) -> dict:
    """LLM-based generation using OpenAI."""
    from openai import AsyncOpenAI

    client = AsyncOpenAI(api_key=settings.openai_api_key)

    system_prompt = f"""Sen bir sunum oluşturma uzmanısın. Kullanıcının verdiği konuda {slide_count} slayt oluştur.
Stil: {style}
Her slayt JSON formatında olmalı ve her text elementinde source_node_ids bulunmalı.
Kaynak ID'leri: {source_ids}

JSON formatı:
[{{"id": "uuid", "order": 0, "elements": [{{"id": "uuid", "type": "text", "position": {{"x": 80, "y": 60}}, "size": {{"width": 800, "height": 60}}, "rotation": 0, "opacity": 1, "z_index": 1, "locked": false, "content": {{"text": "...", "fontSize": 36, "fontFamily": "system-ui, sans-serif", "fontWeight": "bold", "fontStyle": "normal", "textAlign": "left", "color": "#ffffff", "lineHeight": 1.3}}, "source_node_ids": [...], "confidence_level": "high"}}], "notes": "", "importance_score": 1.0, "background": {{"type": "solid", "value": "#1a1a2e"}}}}]"""

    response = await client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt},
        ],
        response_format={"type": "json_object"},
        temperature=0.7,
    )

    content = response.choices[0].message.content or "[]"
    try:
        data = json.loads(content)
        slides = data if isinstance(data, list) else data.get("slides", [])
    except json.JSONDecodeError:
        slides = []

    # Ensure valid UUIDs
    for slide in slides:
        if "id" not in slide:
            slide["id"] = str(uuid.uuid4())
        for el in slide.get("elements", []):
            if "id" not in el:
                el["id"] = str(uuid.uuid4())

    return {"slides": slides, "raw_content": content}


def _build_slide_system_prompt(slide_count: int, style: str, source_ids: list[str]) -> str:
    """Shared system prompt for both GPT-4o and Gemini slide generation."""
    first_source: list[str] = [source_ids[0]] if source_ids else []
    return f"""Sen bir sunum oluşturma uzmanısın. Kullanıcının verdiği konuda tam olarak {slide_count} slayt oluştur.
Stil: {style}
Dil: Türkçe

Kurallar:
1. Her slayt JSON formatında olmalı.
2. Her text elementinde source_node_ids bulunmalı.
3. Başlık slaytı dahil tam {slide_count} slayt oluştur.
4. Slaytlar mantıklı bir sunum akışı izlemeli (giriş → içerik → sonuç).
5. Metin içerikleri gerçekçi ve bilgilendirici olmalı.

Kaynak ID'leri: {source_ids}

Döndürülecek JSON formatı (slides dizisi):
{{
  "slides": [
    {{
      "id": "uuid-string",
      "order": 0,
      "elements": [
        {{
          "id": "uuid-string",
          "type": "text",
          "position": {{"x": 80, "y": 60}},
          "size": {{"width": 800, "height": 80}},
          "rotation": 0,
          "opacity": 1,
          "z_index": 1,
          "locked": false,
          "content": {{
            "text": "Slayt başlığı",
            "fontSize": 42,
            "fontFamily": "system-ui, sans-serif",
            "fontWeight": "bold",
            "fontStyle": "normal",
            "textAlign": "left",
            "color": "#ffffff",
            "lineHeight": 1.2
          }},
          "source_node_ids": {first_source},
          "confidence_level": "high"
        }}
      ],
      "notes": "Konuşmacı notları",
      "importance_score": 1.0,
      "background": {{"type": "solid", "value": "#1a1a2e"}}
    }}
  ]
}}"""


async def _generate_with_gemini(
    prompt: str, slide_count: int, style: str, source_ids: list[str]
) -> dict:
    """LLM-based generation using Google Gemini (google-genai SDK)."""
    from google import genai
    from google.genai import types as genai_types

    client = genai.Client(api_key=settings.google_api_key)

    system_prompt = _build_slide_system_prompt(slide_count, style, source_ids)
    full_prompt = f"{system_prompt}\n\nKonu: {prompt}\n\nJSON yanıtı döndür:"

    response = await client.aio.models.generate_content(
        model="gemini-2.0-flash",
        contents=full_prompt,
        config=genai_types.GenerateContentConfig(
            temperature=0.7,
            max_output_tokens=8192,
            response_mime_type="application/json",
        ),
    )
    content = response.text or "{}"

    try:
        data = json.loads(content)
        slides = data.get("slides", data) if isinstance(data, dict) else data
        if not isinstance(slides, list):
            slides = []
    except json.JSONDecodeError:
        slides = []

    # Ensure valid UUIDs
    for slide in slides:
        if "id" not in slide:
            slide["id"] = str(uuid.uuid4())
        for el in slide.get("elements", []):
            if "id" not in el:
                el["id"] = str(uuid.uuid4())

    return {"slides": slides, "raw_content": content}
