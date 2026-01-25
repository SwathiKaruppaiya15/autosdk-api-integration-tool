from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
import json
import yaml
from typing import Dict, Any

router = APIRouter()

class OpenAPIResponse(BaseModel):
    schema: Dict[str, Any]
    format: str

@router.post("/upload-openapi", response_model=OpenAPIResponse)
async def upload_openapi(file: UploadFile = File(...)):
    """Upload and parse OpenAPI/Swagger JSON or YAML file"""
    try:
        # Check file type
        if not file.filename.endswith(('.json', '.yaml', '.yml')):
            raise HTTPException(status_code=400, detail="File must be JSON, YAML, or YML")
        
        # Read file content
        content = await file.read()
        
        # Parse based on file extension
        if file.filename.endswith('.json'):
            try:
                schema = json.loads(content.decode('utf-8'))
                format_type = "json"
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid JSON file")
        else:  # YAML/YML
            try:
                schema = yaml.safe_load(content.decode('utf-8'))
                format_type = "yaml"
            except yaml.YAMLError:
                raise HTTPException(status_code=400, detail="Invalid YAML file")
        
        # Validate basic OpenAPI structure
        if not isinstance(schema, dict):
            raise HTTPException(status_code=400, detail="Invalid OpenAPI schema format")
        
        # Convert OpenAPI to our internal schema format
        converted_schema = convert_openapi_to_internal(schema)
        
        return OpenAPIResponse(
            schema=converted_schema,
            format=format_type
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")

def convert_openapi_to_internal(openapi_schema: Dict[str, Any]) -> Dict[str, Any]:
    """Convert OpenAPI schema to internal schema format"""
    internal_schema = {
        "base_url": "",
        "auth": {},
        "endpoints": []
    }
    
    # Extract base URL from servers or host
    if "servers" in openapi_schema and openapi_schema["servers"]:
        internal_schema["base_url"] = openapi_schema["servers"][0].get("url", "")
    elif "host" in openapi_schema:
        scheme = openapi_schema.get("schemes", ["https"])[0]
        base_path = openapi_schema.get("basePath", "")
        internal_schema["base_url"] = f"{scheme}://{openapi_schema['host']}{base_path}"
    
    # Extract authentication info
    if "components" in openapi_schema and "securitySchemes" in openapi_schema["components"]:
        security_schemes = openapi_schema["components"]["securitySchemes"]
        for scheme_name, scheme in security_schemes.items():
            if scheme.get("type") == "http" and scheme.get("scheme") == "bearer":
                internal_schema["auth"] = {
                    "type": "bearer",
                    "location": "header"
                }
                break
            elif scheme.get("type") == "apiKey":
                internal_schema["auth"] = {
                    "type": "api_key",
                    "location": scheme.get("in", "header"),
                    "scheme": scheme.get("name", "Authorization")
                }
                break
    
    # Extract endpoints
    if "paths" in openapi_schema:
        for path, path_item in openapi_schema["paths"].items():
            for method, operation in path_item.items():
                if method.upper() in ["GET", "POST", "PUT", "DELETE", "PATCH"]:
                    endpoint = {
                        "method": method.upper(),
                        "path": path,
                        "description": operation.get("summary", ""),
                        "parameters": []
                    }
                    
                    # Extract parameters
                    if "parameters" in operation:
                        for param in operation["parameters"]:
                            param_info = {
                                "name": param.get("name", ""),
                                "in": param.get("in", ""),
                                "required": param.get("required", False),
                                "type": param.get("schema", {}).get("type", "string")
                            }
                            endpoint["parameters"].append(param_info)
                    
                    internal_schema["endpoints"].append(endpoint)
    
    return internal_schema
