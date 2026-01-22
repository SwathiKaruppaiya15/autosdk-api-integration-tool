from fastapi import FastAPI

app = FastAPI()

@app.get("/users")
def users():
    return {"message": "mock response for /users"}
