import base64
import os
import uuid
from pathlib import Path
import binascii

import httpx
from dotenv import load_dotenv

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(ENV_FILE)

CLOUDFLARE_API_TOKEN = os.getenv("CLOUDFLARE_API_TOKEN")
CLOUDFLARE_ACCOUNT_ID = os.getenv("CLOUDFLARE_ACCOUNT_ID")
IMAGE_MODEL_NAME = "@cf/black-forest-labs/flux-1-schnell"

CLOUDFLARE_API_URL = (
    f"https://api.cloudflare.com/client/v4/accounts/"
    f"{CLOUDFLARE_ACCOUNT_ID}/ai/run/{IMAGE_MODEL_NAME}"
)

OUTPUT_DIR = Path(__file__).resolve().parents[1] / "static" / "generated_images"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def create_image_prompt(topic: str, style: str) -> str:
    return f"""
    Create an educational illustration about {topic}.
    Visual style: {style}.
    The image should be visually clear and suitable for a blog article.
    Do not include unnecessary text.
    """.strip()


async def generate_image(topic: str, style: str) -> str:
    prompt = create_image_prompt(topic, style)

    if not CLOUDFLARE_API_TOKEN or not CLOUDFLARE_ACCOUNT_ID:
        raise RuntimeError("Cloudflare credentials are not configured.")

    filename = f"{uuid.uuid4()}.png"
    headers = {
        "Authorization": f"Bearer {CLOUDFLARE_API_TOKEN}",
        "Content-Type": "application/json",
    }
    payload = {"prompt": prompt}

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                CLOUDFLARE_API_URL,
                headers=headers,
                json=payload,
            )
            response.raise_for_status()

            result = response.json()
            image_data = result["result"]["image"]
            image_bytes = base64.b64decode(image_data)

    except httpx.HTTPStatusError as error:
        print(f"Cloudflare API error: {error.response.status_code}")
        raise
    except httpx.RequestError as error:
        print(f"Network error: {error}")
        raise
    except (KeyError, ValueError,binascii.Error) as error:
        print(f"Invalid image response: {error}")
        raise

    image_path = OUTPUT_DIR / filename
    image_path.write_bytes(image_bytes)

    return f"/static/generated_images/{filename}"
