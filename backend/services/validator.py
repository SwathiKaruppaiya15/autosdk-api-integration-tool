from typing import Dict, List, Any

def validate_api_schema(api_schema: Dict[str, Any]) -> Dict[str, List[str]]:
    warnings = []
    errors = []

    # Base URL
    if not api_schema.get("base_url"):
        warnings.append("No base URL detected")

    # Auth
    auth = api_schema.get("auth", {})
    auth_type = auth.get("type")
    if not auth_type or auth_type == "none":
        warnings.append("No authentication method detected")

    # Endpoints
    endpoints = api_schema.get("endpoints", [])
    if not endpoints:
        errors.append("No endpoints detected")
    else:
        for i, endpoint in enumerate(endpoints):
            if not endpoint.get("path"):
                errors.append(f"Endpoint {i+1}: Missing path")

            if not endpoint.get("method"):
                errors.append(f"Endpoint {i+1}: Missing method")

            # REAL confidence check
            confidence_score = endpoint.get("confidence_score", 1)
            if confidence_score < 0.5:
                warnings.append(
                    f"Endpoint {i+1}: Low confidence ({confidence_score})"
                )

    return {
        "warnings": warnings,
        "errors": errors
    }
