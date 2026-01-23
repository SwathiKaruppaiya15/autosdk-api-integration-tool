from fastapi import APIRouter
from services.validator import validate_api_schema

router = APIRouter()

@router.post("/validate")
async def validate(api_schema: dict):
    if "additionalProp1" in api_schema:
        api_schema = api_schema["additionalProp1"]
    return validate_api_schema(api_schema)
