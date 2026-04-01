"""Validator node: enforces anti-hallucination guardrail."""

import copy

from app.graph.state import PipelineState


async def validate(state: PipelineState) -> dict:
    """
    Validator node.
    Rules.md kurali: Hicbir iddia, arkasinda bir source_node olmadan slayta yazilamaz.
    sourceNodeIds bos olan text elementleri "low" confidence olarak isaretlenir.

    NOT: State mutation yapmiyoruz - yeni kopyalar donduruyoruz.
    """
    slides = copy.deepcopy(state["slides"])
    source_node_ids = {sn["id"] for sn in state["source_nodes"]}
    errors: list[str] = []

    for slide in slides:
        for element in slide.get("elements", []):
            if element["type"] == "text":
                element_source_ids = element.get("source_node_ids", [])

                valid_sources = [
                    sid for sid in element_source_ids if sid in source_node_ids
                ]

                if not valid_sources:
                    element["confidence_level"] = "low"
                    element["source_node_ids"] = []
                    errors.append(
                        f"Element {element['id']}: Kaynak bulunamadi, dusuk guven olarak isaretlendi"
                    )
                else:
                    element["source_node_ids"] = valid_sources
                    if len(valid_sources) < len(element_source_ids):
                        element["confidence_level"] = "medium"
                        errors.append(
                            f"Element {element['id']}: Bazi kaynaklar gecersiz, orta guven"
                        )

    return {"slides": slides, "validation_errors": errors}
