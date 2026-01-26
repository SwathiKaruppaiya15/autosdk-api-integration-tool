from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.ingest import router as ingest_router
from routes.extract import router as extract_router
from routes.validate import router as validate_router
from routes.generate import router as generate_router
from routes.download import router as download_router
from routes.mock import router as mock_router
from routes.history import router as history_router
from routes.openapi import router as openapi_router
from routes.tester import router as tester_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://autodsk-api-integration-tool.vercel.app",
        "https://autodsk-api-integration-tool-3py7vzz8m.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



app.include_router(ingest_router)
app.include_router(extract_router)
app.include_router(validate_router)
app.include_router(generate_router)
app.include_router(download_router)
app.include_router(mock_router)
app.include_router(history_router)
app.include_router(openapi_router)
app.include_router(tester_router)


@app.get("/health")
async def health():
    return {"status": "ok"}
