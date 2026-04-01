"""LangGraph state definition for the RAG pipeline."""

from typing import TypedDict


class SourceNodeData(TypedDict):
    id: str
    type: str
    title: str
    url: str
    snippet: str
    retrieved_at: str
    confidence: float


class SlideElementData(TypedDict):
    id: str
    type: str
    position: dict
    size: dict
    rotation: float
    opacity: float
    z_index: int
    locked: bool
    content: dict
    source_node_ids: list[str]
    confidence_level: str


class SlideData(TypedDict):
    id: str
    order: int
    elements: list[SlideElementData]
    notes: str
    importance_score: float
    background: dict


class PipelineState(TypedDict):
    prompt: str
    slide_count: int
    style: str
    context: str | None
    source_nodes: list[SourceNodeData]
    slides: list[SlideData]
    raw_content: str
    validation_errors: list[str]
