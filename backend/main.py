from fastapi import FastAPI
from routes.ingest import router as ingest_router
from routes.extract import router as extract_router
from routes.validate import router as validate_router
from routes.generate import router as generate_router

app = FastAPI()

app.include_router(ingest_router)
app.include_router(extract_router)
app.include_router(validate_router)
app.include_router(generate_router)

@app.get("/health")
async def health():
    return {"status": "ok"}