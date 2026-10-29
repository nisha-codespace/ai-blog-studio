from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.blogs import router as blogs_router

app = FastAPI(title="AI Blog Studio")
app.include_router(blogs_router)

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


app.include_router(blogs_router)