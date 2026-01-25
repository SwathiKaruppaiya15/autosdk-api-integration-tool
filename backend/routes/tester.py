from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, Optional
from services.api_tester import api_tester

router = APIRouter()

class TestRequest(BaseModel):
    base_url: str
    method: str
    path: str
    headers: Optional[Dict[str, str]] = None
    params: Optional[Dict[str, Any]] = None
    body: Optional[Dict[str, Any]] = None
    auth: Optional[Dict[str, str]] = None

class TestSchemaRequest(BaseModel):
    api_schema: Dict[str, Any]
    auth: Optional[Dict[str, str]] = None

@router.post("/test-endpoint")
async def test_endpoint(request: TestRequest):
    """Test a single API endpoint"""
    try:
        result = api_tester.test_endpoint(
            base_url=request.base_url,
            method=request.method,
            path=request.path,
            headers=request.headers,
            params=request.params,
            body=request.body,
            auth=request.auth
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/test-schema")
async def test_schema(request: TestSchemaRequest):
    """Test all endpoints in an API schema"""
    try:
        result = api_tester.test_schema_endpoints(
            api_schema=request.api_schema,
            auth=request.auth
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
