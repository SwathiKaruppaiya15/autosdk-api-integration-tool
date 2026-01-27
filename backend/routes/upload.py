from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
import json
import yaml
from typing import Dict, Any

router = APIRouter()


class UploadResponse(BaseModel):
    success: bool
    api_schema: Dict[str, Any]
    message: str


@router.post("/upload-openapi", response_model=UploadResponse)
async def upload_openapi(file: UploadFile = File(...)):
    """
    Upload OpenAPI/Swagger JSON or YAML file
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")
    
    if not (file.filename.endswith('.json') or file.filename.endswith('.yaml') or file.filename.endswith('.yml')):
        raise HTTPException(status_code=400, detail="File must be JSON or YAML")
    
    try:
        content = await file.read()
        
        # Parse based on file extension
        if file.filename.endswith('.json'):
            try:
                schema = json.loads(content.decode('utf-8'))
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid JSON file")
        else:  # YAML
            try:
                schema = yaml.safe_load(content.decode('utf-8'))
            except yaml.YAMLError:
                raise HTTPException(status_code=400, detail="Invalid YAML file")
        
        # Validate OpenAPI schema
        if not isinstance(schema, dict):
            raise HTTPException(status_code=400, detail="Invalid OpenAPI schema: must be a JSON object")
        
        if 'openapi' not in schema and 'swagger' not in schema:
            raise HTTPException(status_code=400, detail="Invalid OpenAPI schema: missing 'openapi' or 'swagger' field")
        
        if 'paths' not in schema:
            raise HTTPException(status_code=400, detail="Invalid OpenAPI schema: missing 'paths' field")
        
        return UploadResponse(
            success=True,
            api_schema=schema,
            message=f"Successfully uploaded {file.filename}"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")
