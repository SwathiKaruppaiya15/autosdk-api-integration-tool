from fastapi import APIRouter, Response
from services.sdk_generator import generate_sdk_package

router = APIRouter()

@router.post("/download-sdk")
async def download_sdk(api_schema: dict):
    """Generate and download complete SDK package as ZIP file"""
    try:
        zip_data = generate_sdk_package(api_schema)
        
        return Response(
            content=zip_data,
            media_type="application/zip",
            headers={"Content-Disposition": "attachment; filename=sdk_package.zip"}
        )
    except Exception as e:
        return Response(
            content=f"Error generating SDK package: {str(e)}",
            status_code=500,
            media_type="text/plain"
        )
