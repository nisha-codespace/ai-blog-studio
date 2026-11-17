import uuid
import os 
import base64
from pathlib import Path

from dotenv import load_dotenv
from google import genai

ENV_FILE = Path(__file__).resolve().parents[2]/".env"#parent[2]service->app->backend
load_dotenv(ENV_FILE) #load the environment variables from the .env file
API_KEY =os.getenv("GEMINI_API_KEY")

#MODEL_NAME identifies our text model.
#IMAGE_MODEL_NAME identifies our image model.

IMAGE_MODEL_NAME = "gemini-nano-banana-2.1"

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

#This function will make a real Gemini API request whenever it is called. It may consume your API quota.
#Creates an image prompt,Generates a unique filename,Sends the prompt to Gemini,Receives Base64 image data.
#Decodes it into binary bytes , Saves the PNG file , Returns its URL.
async def generate_image(topic: str, style: str):
    prompt = create_image_prompt(topic, style)

    if not CLOUDFLARE_API_TOKEN or not CLOUDFLARE_ACCOUNT_ID:
        raise RuntimeError("Cloudflare credentials are not configured.")

    filename = f"{uuid.uuid4()}.png"
    async with genai.Client(api_key=API_KEY).aio as client:
        interaction = await client.interactions.create(
            model=IMAGE_MODEL_NAME,
            input=prompt
        )
    image_data = interaction.output_image.data
    image_bytes = base64.b64decode(image_data)

    image_path = OUTPUT_DIR / filename

    with open(image_path, "wb") as image_file:
        image_file.write(image_bytes)

    return f"/static/generated_images/{filename}"