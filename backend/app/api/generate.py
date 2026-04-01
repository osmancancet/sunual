"""AI slide generation endpoints."""

from fastapi import APIRouter

from app.models.slide import GenerateRequest, EnhanceRequest, GenerateResponse
from app.graph.pipeline import run_generation_pipeline

router = APIRouter(prefix="/api/generate", tags=["generate"])


@router.post("/slides", response_model=GenerateResponse)
async def generate_slides(req: GenerateRequest):
    result = await run_generation_pipeline(
        prompt=req.prompt,
        slide_count=req.slide_count,
        style=req.style,
        context=req.context,
    )
    return result


@router.post("/enhance", response_model=GenerateResponse)
async def enhance_slide(req: EnhanceRequest):
    result = await run_generation_pipeline(
        prompt=req.instruction,
        slide_count=1,
        style="professional",
        context=str(req.current_content),
    )
    return result
