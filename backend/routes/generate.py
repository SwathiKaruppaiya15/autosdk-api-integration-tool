from fastapi import APIRouter
from pydantic import BaseModel
from services.sdk_generator import generate_python_sdk, generate_javascript_sdk
from services.history_service import history_service

router = APIRouter()


class SDKGenerationRequest(BaseModel):
    api_schema: dict
    language: str = "python"
    url: str = None


@router.post("/generate-sdk")
async def generate_sdk(request: SDKGenerationRequest):
    schema = request.api_schema
    language = request.language.lower()
    
    if "additionalProp1" in schema:
        schema = schema["additionalProp1"]

    generator = generate_javascript_sdk if language == "javascript" else generate_python_sdk
    code = generator(schema)
    generation_id = history_service.add_generation(schema, language, request.url)
    
    return {
        "id": generation_id,
        "language": language,
        "code": code
    }
