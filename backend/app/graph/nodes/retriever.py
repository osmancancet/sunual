"""Retriever node: fetches relevant sources for the given prompt."""

import uuid
from datetime import datetime, timezone

from app.graph.state import PipelineState


async def retrieve(state: PipelineState) -> dict:
    """
    Retriever node.
    Sprint 1: Simulated retrieval. Pinecone entegrasyonu Sprint 3'te yapılacak.
    Gerçek implementasyonda Pinecone'dan vektör araması yapılacak.
    """
    prompt = state["prompt"]

    # Simulated source nodes based on the prompt
    source_nodes = [
        {
            "id": str(uuid.uuid4()),
            "type": "web",
            "title": f"Araştırma: {prompt[:50]}",
            "url": "",
            "snippet": f"'{prompt}' konusu hakkında bilgi kaynağı.",
            "retrieved_at": datetime.now(timezone.utc).isoformat(),
            "confidence": 0.85,
        },
        {
            "id": str(uuid.uuid4()),
            "type": "document",
            "title": f"Doküman: {prompt[:40]} analizi",
            "url": "",
            "snippet": f"'{prompt}' ile ilgili detaylı analiz dokümanı.",
            "retrieved_at": datetime.now(timezone.utc).isoformat(),
            "confidence": 0.92,
        },
    ]

    return {"source_nodes": source_nodes}
