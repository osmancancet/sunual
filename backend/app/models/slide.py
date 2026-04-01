"""Pydantic schemas for API request/response models."""

import uuid
from pydantic import BaseModel, Field


# === Request Models ===


class GenerateRequest(BaseModel):
    prompt: str
    slide_count: int = Field(default=5, ge=1, le=20)
    style: str = "professional"
    context: str | None = None


class EnhanceRequest(BaseModel):
    slide_id: str
    instruction: str
    current_content: dict


class CreatePresentationRequest(BaseModel):
    title: str = "Başlıksız Sunum"


class UpdatePresentationRequest(BaseModel):
    title: str | None = None
    theme: dict | None = None
    slides: list[dict] | None = None
    source_nodes: list[dict] | None = None


# === Response Models ===


class SourceNodeResponse(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str
    title: str
    url: str | None = None
    snippet: str
    retrieved_at: str
    confidence: float = 1.0


class SlideElementResponse(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str
    position: dict
    size: dict
    rotation: float = 0
    opacity: float = 1
    z_index: int = 0
    locked: bool = False
    content: dict
    source_node_ids: list[str] = []
    confidence_level: str = "high"


class SlideResponse(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order: int
    elements: list[SlideElementResponse] = []
    notes: str = ""
    importance_score: float = 1.0
    background: dict = {"type": "solid", "value": "#1a1a2e"}


class GenerateResponse(BaseModel):
    slides: list[SlideResponse]
    source_nodes: list[SourceNodeResponse]


class PresentationResponse(BaseModel):
    id: str
    title: str
    theme: dict
    slides: list[SlideResponse]
    source_nodes: list[SourceNodeResponse]
    metadata: dict
