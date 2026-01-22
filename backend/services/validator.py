from typing import Dict, List

def validate_api_schema(api_schema: Dict) -> Dict[str, List[str]]:
    warnings = []
    errors = []
    
    # Validate base_url
    if not api_schema.get("base_url"):
        warnings.append("No base URL detected")
    
    # Validate auth
    auth_type = api_schema.get("auth", {}).get("type")
    if not auth_type or auth_type == "none":
        warnings.append("No authentication method detected")
    
    # Validate endpoints
    endpoints = api_schema.get("endpoints", [])
    if not endpoints:
        errors.append("No endpoints detected")
    else:
        for i, endpoint in enumerate(endpoints):
            # Check required endpoint fields
            if not endpoint.get("path"):
                errors.append(f"Endpoint {i+1}: Missing path")
            if not endpoint.get("method"):
                errors.append(f"Endpoint {i+1}: Missing method")
            
            # Check confidence level
            confidence = endpoint.get("confidence")
            if confidence == "low":
                warnings.append(f"Endpoint {i+1}: Low confidence detection")
    
    return {
        "warnings": warnings,
        "errors": errors
    }