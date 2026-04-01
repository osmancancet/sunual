"""LangGraph RAG pipeline: Retriever → Generator → Validator → Formatter."""

from langgraph.graph import StateGraph, END

from app.graph.state import PipelineState
from app.graph.nodes.retriever import retrieve
from app.graph.nodes.generator import generate
from app.graph.nodes.validator import validate
from app.graph.nodes.formatter import format_output


def build_pipeline() -> StateGraph:
    """Build the RAG pipeline graph."""
    graph = StateGraph(PipelineState)

    # Add nodes
    graph.add_node("retriever", retrieve)
    graph.add_node("generator", generate)
    graph.add_node("validator", validate)
    graph.add_node("formatter", format_output)

    # Define edges: linear pipeline
    graph.set_entry_point("retriever")
    graph.add_edge("retriever", "generator")
    graph.add_edge("generator", "validator")
    graph.add_edge("validator", "formatter")
    graph.add_edge("formatter", END)

    return graph.compile()


# Compiled pipeline instance
pipeline = build_pipeline()


async def run_generation_pipeline(
    prompt: str,
    slide_count: int = 5,
    style: str = "professional",
    context: str | None = None,
) -> dict:
    """Run the full RAG pipeline and return slides + source nodes."""
    initial_state: PipelineState = {
        "prompt": prompt,
        "slide_count": slide_count,
        "style": style,
        "context": context,
        "source_nodes": [],
        "slides": [],
        "raw_content": "",
        "validation_errors": [],
    }

    result = await pipeline.ainvoke(initial_state)

    return {
        "slides": result["slides"],
        "source_nodes": result["source_nodes"],
    }
