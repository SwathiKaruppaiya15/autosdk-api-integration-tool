import re
from typing import Dict, Any


def extract_api_schema(cleaned_text: str) -> Dict[str, Any]:
    result = {
        "base_url": "",
        "auth": {
            "type": "",
            "location": "",
            "name": ""
        },
        "endpoints": []
    }

    text_lower = cleaned_text.lower()

    # ---------- BASE URL ----------
    base_match = re.search(r'https://api\.[a-zA-Z0-9.-]+', cleaned_text)
    if base_match:
        result["base_url"] = base_match.group(0)

    # ---------- AUTH ----------
    if "authorization" in text_lower or "bearer" in text_lower:
        result["auth"] = {
            "type": "bearer",
            "location": "header",
            "name": "Authorization"
        }
    elif "api key" in text_lower or "x-api-key" in text_lower:
        result["auth"] = {
            "type": "api_key",
            "location": "header",
            "name": "x-api-key"
        }
    else:
        result["auth"]["type"] = "none"

    found = set()

    # ---------- STANDARD PATTERN ----------
    pattern = r'(GET|POST|PUT|DELETE|PATCH)\s+(/[\w\-/{}]+)'
    for method, path in re.findall(pattern, cleaned_text):
        if is_valid_path(path):
            found.add((method.upper(), path))

    # ---------- GITHUB PATTERNS ----------
    github_patterns = [
        r'(/users)',
        r'(/orgs/\{[^}]+\})',
        r'(/repos/\{[^}]+\}/\{[^}]+\})',
        r'(/repos/\{[^}]+\}/issues)',
        r'(/repos/\{[^}]+\}/pulls)',
    ]

    for pattern in github_patterns:
        for match in re.findall(pattern, cleaned_text):
            if is_valid_path(match):
                found.add(("GET", match))

    # ---------- BUILD RESULT ----------
    for method, path in found:
        count = len(re.findall(path, cleaned_text))
        score = min(1.0, count / 3)

        result["endpoints"].append({
            "method": method,
        "path": path,
        "confidence_score": round(score, 2),
        "confidence_reason": f"Found {count} references in documentation"
    })

    return result


def is_valid_path(path: str) -> bool:
    if not path.startswith("/"):
        return False

    if len(path.split("/")) < 2:
        return False

    bad = ["docs", "about", "assets", "help", "blog", "security"]
    for word in bad:
        if word in path:
            return False

    return True
