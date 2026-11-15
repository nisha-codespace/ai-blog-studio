from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.blogs import router as blogs_router


app = FastAPI(title="AI Blog Studio")


# Serve generated images
STATIC_DIR = Path(__file__).resolve().parent / "static"

app.mount(
    "/static",
    StaticFiles(directory=STATIC_DIR),
    name="static"
)


# Register blog API routes
app.include_router(blogs_router)


# Allow frontend-backend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Welcome to AI Blog Studio"}


@app.get("/about")
def about():
    return {
        "project": "AI Blog Studio",
        "purpose": "Create AI-powered blogs"
    }