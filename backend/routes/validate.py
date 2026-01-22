from fastapi import APIRouter
from services.validator import validate_api_schema

router = APIRouter()

@router.post("/validate")
async def validate(api_schema: dict):
    result = validate_api_schema(api_schema)
    return result