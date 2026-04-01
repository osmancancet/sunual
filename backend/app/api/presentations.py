"""Presentation CRUD endpoints."""

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException

from app.models.slide import (
    CreatePresentationRequest,
    UpdatePresentationRequest,
    PresentationResponse,
    SlideResponse,
    SourceNodeResponse,
)

router = APIRouter(prefix="/api/presentations", tags=["presentations"])

# In-memory store for Sprint 1 (PostgreSQL entegrasyonu Sprint 2'de)
_presentations: dict[str, dict] = {}


@router.post("", response_model=PresentationResponse)
async def create_presentation(req: CreatePresentationRequest):
    pres_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    slide_id = str(uuid.uuid4())

    presentation = {
        "id": pres_id,
        "title": req.title,
        "theme": {
            "primaryColor": "#6366f1",
            "backgroundColor": "#1a1a2e",
            "fontFamily": "system-ui, sans-serif",
            "fontSize": 16,
        },
        "slides": [
            {
                "id": slide_id,
                "order": 0,
                "elements": [],
                "notes": "",
                "importance_score": 1.0,
                "background": {"type": "solid", "value": "#1a1a2e"},
            }
        ],
        "source_nodes": [],
        "metadata": {
            "createdAt": now,
            "updatedAt": now,
            "author": "",
            "tags": [],
        },
    }

    _presentations[pres_id] = presentation
    return presentation


@router.get("/{presentation_id}", response_model=PresentationResponse)
async def get_presentation(presentation_id: str):
    if presentation_id not in _presentations:
        raise HTTPException(status_code=404, detail="Sunum bulunamadı")
    return _presentations[presentation_id]


@router.put("/{presentation_id}", response_model=PresentationResponse)
async def update_presentation(presentation_id: str, req: UpdatePresentationRequest):
    if presentation_id not in _presentations:
        raise HTTPException(status_code=404, detail="Sunum bulunamadı")

    pres = _presentations[presentation_id]

    if req.title is not None:
        pres["title"] = req.title
    if req.theme is not None:
        pres["theme"] = req.theme
    if req.slides is not None:
        pres["slides"] = req.slides
    if req.source_nodes is not None:
        pres["source_nodes"] = req.source_nodes

    pres["metadata"]["updatedAt"] = datetime.now(timezone.utc).isoformat()
    return pres
