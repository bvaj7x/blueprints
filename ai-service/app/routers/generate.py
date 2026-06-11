"""Router for prompt generation endpoint."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.prompt_engine import generate_prompt

router = APIRouter()


class GenerateRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=1000, description="User's base query")


class GenerateResponse(BaseModel):
    prompt: str
    model: str = "gpt-4"
    tokens_used: int = 0


@router.post("", response_model=GenerateResponse)
async def generate(request: GenerateRequest):
    """Generate an advanced system prompt from a user query."""
    try:
        result = await generate_prompt(request.query)
        return GenerateResponse(
            prompt=result["prompt"],
            model=result.get("model", "gpt-4"),
            tokens_used=result.get("tokens_used", 0),
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")