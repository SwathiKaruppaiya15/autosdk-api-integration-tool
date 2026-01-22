import re
from typing import Dict, Any, Optional, List

def generate_python_sdk(api_schema: dict) -> str:
    base_url = api_schema.get("base_url", "https://api.example.com")
    auth = api_schema.get("auth", {})
    endpoints = api_schema.get("endpoints", [])
    
    # Generate Python SDK code
    code_lines = [
        "import requests",
        "from typing import Dict, Any, Optional",
        "",
        "class APIClient:",
        "    def __init__(self, base_url: str = None, api_key: str = None):",
        f"        self.base_url = base_url or '{base_url}'",
        "        self.session = requests.Session()",
        ""
    ]
    
    # Add authentication setup
    if auth.get("type") == "api_key":
        if auth.get("location") == "header":
            code_lines.extend([
                "        if api_key:",
                "            self.session.headers.update({'Authorization': f'Bearer {api_key}'})",
                ""
            ])
        elif auth.get("location") == "query":
            code_lines.extend([
                "        self.api_key = api_key",
                ""
            ])
    elif auth.get("type") == "bearer":
        code_lines.extend([
            "        if api_key:",
            "            self.session.headers.update({'Authorization': f'Bearer {api_key}'})",
            ""
        ])
    
    # Generate one method per endpoint
    for endpoint in endpoints:
        method = endpoint.get("method", "GET").lower()
        path = endpoint.get("path", "")
        
        # Generate method name like get_users, post_repos
        method_name = generate_method_name(method, path)
        
        # Generate method code
        method_code = generate_method_code(method_name, method, path, auth.get("location"))
        code_lines.extend(method_code)
    
    return "\n".join(code_lines)

def generate_method_name(method: str, path: str) -> str:
    # Remove leading slash and split path
    path_parts = path.strip("/").split("/")
    
    # Filter out parameter placeholders and empty parts
    clean_parts = [part for part in path_parts if part and not part.startswith("{")]
    
    # Generate method name
    if clean_parts:
        name_parts = [method]
        for part in clean_parts[:2]:  # Limit to first 2 parts
            words = re.split(r'[-_]', part)
            name_parts.extend(words)
        method_name = "_".join(name_parts)
    else:
        method_name = f"{method}_endpoint"
    
    return method_name

def generate_method_code(method_name: str, method: str, path: str, auth_location: str = None) -> List[str]:
    # Generate method signature
    params = []
    
    # Extract path parameters
    path_params = re.findall(r'\{([^}]+)\}', path)
    for param in path_params:
        params.append(f"{param}: str")
    
    # Add optional data parameter for POST/PUT/PATCH
    if method in ["post", "put", "patch"]:
        params.append("data: Dict[str, Any] = None")
    
    # Add optional params parameter
    params.append("params: Dict[str, Any] = None")
    
    param_str = ", ".join(params) if params else ""
    
    method_code = [
        f"    def {method_name}(self{', ' + param_str if param_str else ''}) -> Dict[str, Any]:",
        f"        url = f'{{self.base_url}}{path}'",
    ]
    
    # Add path parameter substitution
    for param in path_params:
        method_code.append(f"        url = url.replace('{{{param}}}', {param})")
    
    # Add query parameters
    if auth_location == "query":
        method_code.extend([
            "        if params is None:",
            "            params = {}",
            "        if hasattr(self, 'api_key') and self.api_key:",
            "            params['api_key'] = self.api_key",
        ])
    elif params:
        method_code.append("        if params is None:")
        method_code.append("            params = {}")
    
    # Add request call based on method
    if method == "get":
        method_code.append("        response = self.session.get(url, params=params)")
    elif method == "post":
        method_code.append("        response = self.session.post(url, json=data, params=params)")
    elif method == "put":
        method_code.append("        response = self.session.put(url, json=data, params=params)")
    elif method == "patch":
        method_code.append("        response = self.session.patch(url, json=data, params=params)")
    elif method == "delete":
        method_code.append("        response = self.session.delete(url, params=params)")
    else:
        method_code.append(f"        response = self.session.request('{method.upper()}', url, params=params)")
    
    # Add response handling
    method_code.extend([
        "        response.raise_for_status()",
        "        return response.json()",
        ""
    ])
    
    return method_code
