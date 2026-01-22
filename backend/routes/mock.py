from fastapi import APIRouter
from services.mock_generator import generate_mock_server

router = APIRouter()

@router.post("/mock")
async def mock(api_schema: dict):
    code = generate_mock_server(api_schema)
    return {"mock_server_code": code}
