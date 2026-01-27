from fastapi import APIRouter, UploadFile, Form, HTTPException
from pydantic import BaseModel
import json
from services.sdk_generator import generate_python_sdk, generate_javascript_sdk
from services.history_service import history_service

router = APIRouter()


class SDKGenerationFileResponse(BaseModel):
    id: str
    language: str
    code: str


@router.post("/generate-sdk-file", response_model=SDKGenerationFileResponse)
async def generate_sdk_from_file(file: UploadFile, language: str = Form("python")):
    """
    Generate SDK from uploaded OpenAPI JSON file
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")
    
    if not file.filename.endswith('.json'):
        raise HTTPException(status_code=400, detail="File must be JSON")
    
    try:
        content = await file.read()
        
        # Parse JSON file
        try:
            schema = json.loads(content.decode('utf-8'))
        except json.JSONDecodeError:
            raise HTTPException(status_code=400, detail="Invalid JSON file")
        
        # Validate that it's an OpenAPI schema
        if not isinstance(schema, dict):
            raise HTTPException(status_code=400, detail="Invalid OpenAPI schema: must be a JSON object")
        
        if 'openapi' not in schema and 'swagger' not in schema:
            raise HTTPException(status_code=400, detail="Invalid OpenAPI schema: missing 'openapi' or 'swagger' field")
        
        if 'paths' not in schema:
            raise HTTPException(status_code=400, detail="Invalid OpenAPI schema: missing 'paths' field")
        
        # Handle additionalProp1 wrapper if present
        if "additionalProp1" in schema:
            schema = schema["additionalProp1"]
        
        # Use existing generation logic
        language_lower = language.lower()
        generator = generate_javascript_sdk if language_lower == "javascript" else generate_python_sdk
        code = generator(schema)
        generation_id = history_service.add_generation(schema, language_lower, f"file://{file.filename}")
        
        return SDKGenerationFileResponse(
            id=generation_id,
            language=language_lower,
            code=code
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")
