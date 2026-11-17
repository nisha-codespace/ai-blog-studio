import uuid
import os 
import base64
from pathlib import Path

from dotenv import load_dotenv
import httpx

ENV_FILE = Path(__file__).resolve().parents[2]/".env"#parent[2]service->app->backend
load_dotenv(ENV_FILE) #load the environment variables from the .env file
CLOUDFLARE_API_TOKEN = os.getenv("CLOUDFLARE_API_TOKEN")
CLOUDFLARE_ACCOUNT_ID = os.getenv("CLOUDFLARE_ACCOUNT_ID")
IMAGE_MODEL_NAME = "@cf/black-forest-labs/flux-1-schnell"
#MODEL_NAME identifies our text model.
#IMAGE_MODEL_NAME identifies our image model.

CLOUDFLARE_API_URL = (
    f"https://api.cloudflare.com/client/v4/accounts/"
    f"{CLOUDFLARE_ACCOUNT_ID}/ai/run/{IMAGE_MODEL_NAME}"
)

def create_image_prompt(topic: str, style: str) -> str:
    prompt = f"""
    Create an educational illustration about {topic}.
    Visual style: {style}.
    The image should be visually clear and suitable for a blog article.
    Do not include unnecessary text.
    """
    return prompt

OUTPUT_DIR = Path(__file__).resolve().parents[1] / "static" / "generated_images"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

#Creates an image prompt,Generates a unique filename,Sends the prompt to Gemini,Receives Base64 image data.
#Decodes it into binary bytes , Saves the PNG file , Returns its URL.
async def generate_image(topic: str, style: str):
    prompt = create_image_prompt(topic, style)

    if not CLOUDFLARE_API_TOKEN or not CLOUDFLARE_ACCOUNT_ID:
        raise RuntimeError("Cloudflare credentials are not configured.")

    filename = f"{uuid.uuid4()}.png"
    headers = {
    "Authorization": f"Bearer {CLOUDFLARE_API_TOKEN}",
    "Content-Type": "application/json",
    }
    payload = {
    "prompt": prompt
    }
    #Cloudflare response → Base64 → Image bytes → Unique filename → File path → Saved PNG.
    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.post(
            CLOUDFLARE_API_URL,
            headers=headers,
            json=payload
        )
        response.raise_for_status()
        result = response.json()
        image_data = result["result"]["image"]
        image_bytes = base64.b64decode(image_data)
    
    image_path = OUTPUT_DIR / filename

    image_path.write_bytes(image_bytes)
    return f"/static/generated_images/{filename}"