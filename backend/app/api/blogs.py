from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.blog_service import generate_blog_content

router = APIRouter(prefix="/api/blogs", tags=["Blogs"])


class BlogRequest(BaseModel):
    topic: str = Field(min_length=3, max_length=200)
    tone: Literal["professional", "casual", "educational"] = "professional"
    length: Literal["short", "medium", "long"] = "medium"


@router.post("/generate")
async def generate_blog(request: BlogRequest):
    topic = request.topic.strip()

    if len(topic) < 3:
        raise HTTPException(
            status_code=422,
            detail="Topic must contain at least 3 non-space characters.",
        )

    try:
        blog = await generate_blog_content(
            topic=topic,
            tone=request.tone,
            length=request.length,
        )

        return {
            "message": "Blog generated successfully",
            "topic": topic,
            "tone": request.tone,
            "length": request.length,
            "blog": blog,
        }

    except HTTPException:
        raise

    except Exception as exc:
        print(f"Blog generation failed: {exc}")
        raise HTTPException(
            status_code=502,
            detail="Unable to generate the blog. Check whether Ollama is running.",
        ) from exc