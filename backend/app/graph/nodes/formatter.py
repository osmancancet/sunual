"""Formatter node: ensures output conforms to the Slide JSON schema."""

import uuid

from app.graph.state import PipelineState


async def format_output(state: PipelineState) -> dict:
    """
    Formatter node.
    Validates and normalizes all slides to conform to the canonical schema.
    """
    slides = state["slides"]
    formatted_slides = []

    for i, slide in enumerate(slides):
        formatted_slide = {
            "id": slide.get("id", str(uuid.uuid4())),
            "order": i,
            "elements": [],
            "notes": slide.get("notes", ""),
            "importance_score": slide.get("importance_score", 1.0),
            "background": slide.get("background", {"type": "solid", "value": "#1a1a2e"}),
        }

        for element in slide.get("elements", []):
            formatted_element = {
                "id": element.get("id", str(uuid.uuid4())),
                "type": element.get("type", "text"),
                "position": element.get("position", {"x": 0, "y": 0}),
                "size": element.get("size", {"width": 300, "height": 200}),
                "rotation": element.get("rotation", 0),
                "opacity": element.get("opacity", 1),
                "z_index": element.get("z_index", 0),
                "locked": element.get("locked", False),
                "content": element.get("content", {}),
                "source_node_ids": element.get("source_node_ids", []),
                "confidence_level": element.get("confidence_level", "high"),
            }
            formatted_slide["elements"].append(formatted_element)

        formatted_slides.append(formatted_slide)

    return {"slides": formatted_slides}
