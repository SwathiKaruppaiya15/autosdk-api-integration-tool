from fastapi import APIRouter
from pydantic import BaseModel
from services.sdk_generator import generate_python_sdk, generate_javascript_sdk
from services.history_service import history_service

router = APIRouter()

class GenerateRequest(BaseModel):
    api_schema: dict
    language: str = "python"
    url: str = None

@router.post("/generate-sdk")
async def generate_sdk(request: GenerateRequest):
    api_schema = request.api_schema
    language = request.language.lower()
    
    if "additionalProp1" in api_schema:
        api_schema = api_schema["additionalProp1"]

    # Generate code
    if language == "javascript":
        code = generate_javascript_sdk(api_schema)
    else:
        code = generate_python_sdk(api_schema)
    
    # Save to history
    generation_id = history_service.add_generation(api_schema, language, request.url)
    
    return {
        "id": generation_id,
        "language": language,
        "code": code
    }
