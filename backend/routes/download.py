from fastapi import APIRouter, Response
from pydantic import BaseModel
from services.sdk_generator import generate_sdk_package

router = APIRouter()

class DownloadRequest(BaseModel):
    api_schema: dict
    language: str = "python"

@router.post("/download-sdk")
async def download_sdk(request: DownloadRequest):
    """Generate and download complete SDK package as ZIP file"""
    try:
        zip_data = generate_sdk_package(request.api_schema, request.language.lower())
        
        filename = f"sdk_{request.language}_package.zip"
        
        return Response(
            content=zip_data,
            media_type="application/zip",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        return Response(
            content=f"Error generating SDK package: {str(e)}",
            status_code=500,
            media_type="text/plain"
        )
