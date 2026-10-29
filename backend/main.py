from fastapi import FastAPI

app =FastAPI()

@app.get("/")

def home():
    return{"message":"welcometo AI Blog Studio"}

@app.get("/about")
def about():
    return {
        "project": "AI Blog Studio",
        "purpose": "Create AI-powered blogs"
    }