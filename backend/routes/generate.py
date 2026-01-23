from fastapi import APIRouter
from services.sdk_generator import generate_python_sdk

router = APIRouter()

@router.post("/generate-sdk")
async def generate_sdk(api_schema: dict):
    if "additionalProp1" in api_schema:
        api_schema = api_schema["additionalProp1"]

    code = generate_python_sdk(api_schema)
    return {
        "language": "python",
        "code": code
    }
