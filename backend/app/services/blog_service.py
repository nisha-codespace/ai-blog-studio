import httpx

OLLAMA_URL = "http://127.0.0.1:11434/api/generate"
MODEL_NAME = "qwen2.5:3b"

async def generate_blog_content(topic: str, tone: str, length: str):
    prompt = f"""
    You are a professional blog writer.

    Write a blog about: {topic}

    Tone: {tone}
    Length: {length}

    Requirements:
    1. Give the blog a clear, engaging title.
    2. Write an introduction.
    3. Include 3 to 5 sections with meaningful headings.
    4. Explain the topic with useful details and examples.
    5. Finish with a conclusion.
    6. Avoid repetitive sentences.
    7. Return only the blog content, without discussing these instructions.
    """
    async with httpx.AsyncClient(timeout=180.0) as client:
        response = await client.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "stream": False,
            },
        )


        response.raise_for_status()
        result = response.json()

    return result["response"].strip()