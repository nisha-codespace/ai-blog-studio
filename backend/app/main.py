from fastapi import FastAPI

app = FastAPI(title="AI Blog Studio")


@app.get("/")
def home():
    return {"message": "Welcome to AI Blog Studio"}
