import re
import zipfile
import io
import os
from typing import Dict, Any, Optional, List

def generate_python_sdk(api_schema: dict) -> str:
    base_url = api_schema.get("base_url", "https://api.example.com")
    auth = api_schema.get("auth", {})
    endpoints = api_schema.get("endpoints", [])
    
    # Determine if authentication is required
    requires_auth = bool(auth.get("type"))
    
    # Generate Python SDK code
    code_lines = [
        "import requests",
        "import os",
        "from typing import Dict, Any, Optional",
        "",
        "class APIClient:",
        "    def __init__(self, base_url: str = None, api_key: str = None):",
        f"        self.base_url = base_url or '{base_url}'",
        "        self.session = requests.Session()",
        "        ",
        "        # Handle authentication securely",
        "        self.api_key = api_key or os.environ.get('GITHUB_TOKEN')",
    ]
    
    # Only add authentication validation if auth is required
    if requires_auth:
        code_lines.extend([
            "        if not self.api_key:",
            "            raise ValueError(\"API key required. Set GITHUB_TOKEN environment variable or pass api_key parameter.\")",
        ])
    
    # Add requires_auth property
    code_lines.extend([
        "",
        "    @property",
        f"    def requires_auth(self) -> bool:",
        f"        return {str(requires_auth)}",
        "        ",
        "    def _setup_auth(self):",
        '        """Setup authentication headers"""',
    ])
    
    # Add authentication setup only if auth is configured
    if auth.get("type") in ["api_key", "bearer"]:
        auth_header = "Bearer" if auth.get("type") == "bearer" else auth.get("scheme", "Bearer")
        code_lines.extend([
            f"        if self.api_key:",
            f"            self.session.headers.update({{'Authorization': f'{auth_header} {{self.api_key}}'}})",
            ""
        ])
    else:
        code_lines.extend([
            "        pass  # No authentication required",
            ""
        ])
    
    # Generate one method per endpoint
    for endpoint in endpoints:
        method = endpoint.get("method", "GET").lower()
        path = endpoint.get("path", "")
        
        # Generate method name like get_users, post_repos
        method_name = generate_method_name(method, path)
        
        # Generate method code
        method_code = generate_method_code(method_name, method, path, auth.get("location"), requires_auth)
        code_lines.extend(method_code)
    
    # Add authentication setup call only if auth is required
    if requires_auth:
        code_lines.extend([
            "",
            "    def _ensure_auth(self):",
            '        """Ensure authentication is set up before making requests"""',
            "        if self.requires_auth and not self.api_key:",
            "            raise ValueError(\"Authentication required. Set GITHUB_TOKEN environment variable or pass api_key parameter.\")",
            "        self._setup_auth()",
            ""
        ])
    
    return "\n".join(code_lines)

def generate_javascript_sdk(api_schema: dict) -> str:
    base_url = api_schema.get("base_url", "https://api.example.com")
    auth = api_schema.get("auth", {})
    endpoints = api_schema.get("endpoints", [])
    
    # Determine if authentication is required
    requires_auth = bool(auth.get("type"))
    
    # Generate JavaScript SDK code
    code_lines = [
        "class APIClient {",
        "  constructor(baseUrl = null, apiKey = null) {",
        f"    this.baseUrl = baseUrl || '{base_url}';",
        "    this.apiKey = apiKey || (typeof process !== 'undefined' ? process.env.GITHUB_TOKEN : null);",
        "    this.defaultHeaders = {",
        "      'Content-Type': 'application/json',",
        "    };",
        "  }",
        ""
    ]
    
    # Add authentication setup only if auth is required
    if requires_auth:
        code_lines.extend([
            "  _ensureAuth() {",
            "    if (!this.apiKey) {",
            "      throw new Error('API key required. Set GITHUB_TOKEN environment variable or pass apiKey parameter.');",
            "    }",
            "  }",
            ""
        ])
    
    # Add authentication method
    if auth.get("type") in ["api_key", "bearer"]:
        auth_header = "Bearer" if auth.get("type") == "bearer" else auth.get("scheme", "Bearer")
        code_lines.extend([
            "  _getAuthHeaders() {",
            "    const headers = { ...this.defaultHeaders };",
            "    if (this.apiKey) {",
            f"      headers['Authorization'] = '{auth_header} ${{this.apiKey}}';",
            "    }",
            "    return headers;",
            "  }",
            ""
        ])
    else:
        code_lines.extend([
            "  _getAuthHeaders() {",
            "    return this.defaultHeaders;",
            "  }",
            ""
        ])
    
    # Generate one method per endpoint
    for endpoint in endpoints:
        method = endpoint.get("method", "GET").lower()
        path = endpoint.get("path", "")
        
        # Generate method name like getUsers, postRepos
        method_name = generate_js_method_name(method, path)
        
        # Generate method code
        method_code = generate_js_method_code(method_name, method, path, requires_auth)
        code_lines.extend(method_code)
    
    code_lines.extend([
        "}",
        "",
        "// Export for both Node.js and browser",
        "if (typeof module !== 'undefined' && module.exports) {",
        "  module.exports = APIClient;",
        "} else if (typeof window !== 'undefined') {",
        "  window.APIClient = APIClient;",
        "}"
    ])
    
    return "\n".join(code_lines)

def generate_sdk_package(api_schema: dict, language: str = "python") -> bytes:
    """Generate a complete SDK package as ZIP file"""
    
    if language == "javascript":
        # Generate the client code
        client_code = generate_javascript_sdk(api_schema)
        
        # Generate README.md
        readme_content = generate_js_readme(api_schema)
        
        # Generate example.js
        example_code = generate_js_example(api_schema)
        
        # Create ZIP file in memory
        zip_buffer = io.BytesIO()
        
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
            # Add client.js
            zip_file.writestr('client.js', client_code)
            
            # Add README.md
            zip_file.writestr('README.md', readme_content)
            
            # Add example.js
            zip_file.writestr('example.js', example_code)
            
            # Add package.json
            package_json = generate_package_json(api_schema)
            zip_file.writestr('package.json', package_json)
    else:
        # Generate the client code
        client_code = generate_python_sdk(api_schema)
        
        # Generate README.md
        readme_content = generate_readme(api_schema)
        
        # Generate example.py
        example_code = generate_example(api_schema)
        
        # Create ZIP file in memory
        zip_buffer = io.BytesIO()
        
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
            # Add client.py
            zip_file.writestr('client.py', client_code)
            
            # Add README.md
            zip_file.writestr('README.md', readme_content)
            
            # Add example.py
            zip_file.writestr('example.py', example_code)
    
    zip_buffer.seek(0)
    return zip_buffer.getvalue()

def generate_readme(api_schema: dict) -> str:
    """Generate README.md content"""
    base_url = api_schema.get("base_url", "https://api.example.com")
    auth = api_schema.get("auth", {})
    endpoints = api_schema.get("endpoints", [])
    
    readme_lines = [
        "# Generated API SDK",
        "",
        "This SDK was automatically generated from API documentation.",
        "",
        "## Installation",
        "",
        "```bash",
        "pip install requests",
        "```",
        "",
        "## Usage",
        "",
        "```python",
        "from client import APIClient",
        "",
        "# Initialize the client",
    ]
    
    if auth.get("type") in ["bearer", "api_key"]:
        readme_lines.extend([
            "# Option 1: Use environment variable (recommended)",
            "export GITHUB_TOKEN=your_api_token_here",
            "client = APIClient(base_url='https://api.example.com')",
            "",
            "# Option 2: Pass API key directly (less secure)",
            "# client = APIClient(base_url='https://api.example.com', api_key='your-api-key')",
        ])
    else:
        readme_lines.extend([
            "client = APIClient(base_url='https://api.example.com')",
        ])
    
    readme_lines.extend([
        "",
        "# Make API calls",
        "# Example:",
        "# result = client.get_users()",
        "# print(result)",
        "```",
        "",
        "## Available Methods",
        ""
    ])
    
    # List available methods
    for endpoint in endpoints:
        method = endpoint.get("method", "GET").lower()
        path = endpoint.get("path", "")
        method_name = generate_method_name(method, path)
        
        # Extract parameters
        path_params = re.findall(r'\{([^}]+)\}', path)
        param_list = []
        for param in path_params:
            param_list.append(param)
        
        if param_list:
            params_str = ", ".join(param_list)
            readme_lines.append(f"- `client.{method_name}({params_str})`")
        else:
            readme_lines.append(f"- `client.{method_name}()`")
    
    readme_lines.extend([
        "",
        "## Authentication",
        ""
    ])
    
    if auth.get("type") == "bearer":
        readme_lines.extend([
            "This API uses Bearer token authentication. The SDK will automatically use the GITHUB_TOKEN environment variable.",
            "",
            "```bash",
            "export GITHUB_TOKEN=your_bearer_token_here",
            "```",
            "",
            "```python",
            "client = APIClient()  # Will use GITHUB_TOKEN automatically",
            "```",
        ])
    elif auth.get("type") == "api_key":
        location = auth.get("location", "header")
        if location == "header":
            readme_lines.extend([
                "This API uses API key authentication in headers. The SDK will automatically use the GITHUB_TOKEN environment variable.",
                "",
                "```bash",
                "export GITHUB_TOKEN=your_api_key_here",
                "```",
                "",
                "```python",
                "client = APIClient()  # Will use GITHUB_TOKEN automatically",
                "```",
            ])
        else:
            readme_lines.extend([
                "This API uses API key authentication in query parameters. The SDK will automatically use the GITHUB_TOKEN environment variable.",
                "",
                "```bash",
                "export GITHUB_TOKEN=your_api_key_here",
                "```",
                "",
                "```python",
                "client = APIClient()  # Will use GITHUB_TOKEN automatically",
                "```",
            ])
    else:
        readme_lines.extend([
            "No authentication required for this API.",
        ])
    
    # Add security section
    readme_lines.extend([
        "",
        "## 🔐 Security",
        "",
        "⚠️ **IMPORTANT**: Never hardcode API keys or tokens in your code!",
        "",
        "### Recommended Approach:",
        "1. Use environment variables (preferred)",
        "2. Pass API key as parameter (less secure)",
        "",
        "### Environment Variables:",
        "```bash",
        "# Set your API token",
        "export GITHUB_TOKEN=your_token_here",
        "",
        "# Run your script",
        "python example.py",
        "```",
        "",
        "### Security Best Practices:",
        "- Never commit API keys to version control",
        "- Use environment variables in production",
        "- Rotate API keys regularly",
        "- Use different keys for different environments",
        "",
        "### Error Handling:",
        "The SDK will raise a clear error if authentication is missing:",
        "```python",
        "ValueError: API key required. Set GITHUB_TOKEN environment variable or pass api_key parameter.",
        "```",
        "",
        "## Error Handling",
        "",
        "The SDK will raise HTTP exceptions for failed requests. Use try-except blocks:",
        "",
        "```python",
        "try:",
        "    result = client.get_users()",
        "    print(result)",
        "except requests.exceptions.HTTPError as e:",
        "    print(f'Error: {e}')",
        "```",
        "",
        f"Base URL: {base_url}",
        f"Generated endpoints: {len(endpoints)}",
    ])
    
    return "\n".join(readme_lines)

def generate_example(api_schema: dict) -> str:
    """Generate example.py content"""
    base_url = api_schema.get("base_url", "https://api.example.com")
    auth = api_schema.get("auth", {})
    endpoints = api_schema.get("endpoints", [])
    
    example_lines = [
        "from client import APIClient",
        "",
        "def main():",
        "    # Initialize the API client",
        "    # The SDK will automatically use GITHUB_TOKEN environment variable",
        "    # or you can pass api_key parameter explicitly",
    ]
    
    if auth.get("type") in ["bearer", "api_key"]:
        example_lines.extend([
            "    # Option 1: Use environment variable (recommended)",
            "    # export GITHUB_TOKEN=your_api_token_here",
            "    # client = APIClient(base_url='https://api.example.com')",
            "",
            "    # Option 2: Pass API key directly (less secure)",
            "    # client = APIClient(",
            f"    #     base_url='{base_url}',",
            "    #     api_key='your-api-key'",
            "    # )",
            "",
            f"    client = APIClient(base_url='{base_url}')",
        ])
    else:
        example_lines.extend([
            f"    client = APIClient(base_url='{base_url}')",
        ])
    
    example_lines.extend([
        "",
        "    try:",
        "        # Example API calls",
    ])
    
    # Add example calls for a few endpoints
    sample_endpoints = endpoints[:3]  # Limit to first 3 endpoints
    
    if sample_endpoints:
        for i, endpoint in enumerate(sample_endpoints):
            method = endpoint.get("method", "GET").lower()
            path = endpoint.get("path", "")
            method_name = generate_method_name(method, path)
            
            # Extract parameters
            path_params = re.findall(r'\{([^}]+)\}', path)
            
            if path_params:
                # Create example parameter values
                param_values = []
                for param in path_params:
                    if 'id' in param.lower():
                        param_values.append(f"'123'")
                    elif 'user' in param.lower():
                        param_values.append(f"'username'")
                    elif 'repo' in param.lower():
                        param_values.append(f"'repository-name'")
                    else:
                        param_values.append(f"'example-{param}'")
                
                params_str = ", ".join(param_values)
                example_lines.append(f"        # {method.upper()} {path}")
                example_lines.append(f"        result{i+1} = client.{method_name}({params_str})")
            else:
                example_lines.append(f"        # {method.upper()} {path}")
                example_lines.append(f"        result{i+1} = client.{method_name}()")
            
            example_lines.append(f"        print(f'Result {i+1}: {{result{i+1}}}')")
            example_lines.append("")
    else:
        # Add fallback content when no endpoints are found
        example_lines.extend([
            "        # No endpoints found in schema",
            "        print('No endpoints found in schema')",
            ""
        ])
    
    example_lines.extend([
        "    except Exception as e:",
        "        print(f'Error occurred: {e}')",
        "",
        "if __name__ == '__main__':",
        "    main()",
    ])
    
    return "\n".join(example_lines)

def generate_method_name(method: str, path: str) -> str:
    # Remove leading slash and split path
    path_parts = path.strip("/").split("/")
    
    # Filter out parameter placeholders and empty parts
    clean_parts = [part for part in path_parts if part and not part.startswith("{")]
    
    # Generate method name with lowercase HTTP method
    if clean_parts:
        name_parts = [method.lower()]  # Use lowercase method
        for part in clean_parts[:2]:  # Limit to first 2 parts
            words = re.split(r'[-_]', part)
            name_parts.extend(words)
        method_name = "_".join(name_parts)
    else:
        method_name = f"{method.lower()}_endpoint"  # Use lowercase method
    
    return method_name

def generate_method_code(method_name: str, method: str, path: str, auth_location: str = None, requires_auth: bool = False) -> List[str]:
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
        method_code.append(f"        url = url.replace('{param}', {param})")
    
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
    
    # Add authentication check before request only if auth is required
    if requires_auth:
        method_code.append("        self._ensure_auth()")
    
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

def generate_js_method_name(method: str, path: str) -> str:
    """Generate JavaScript method name from HTTP method and path"""
    # Remove path parameters and convert to camelCase
    clean_path = re.sub(r'\{[^}]+\}', '', path)
    clean_path = clean_path.strip('/').replace('/', '_')
    
    if not clean_path:
        return method
    
    # Convert to camelCase
    parts = clean_path.split('_')
    method_name = method + parts[0]
    for part in parts[1:]:
        method_name += part.capitalize()
    
    return method_name

def generate_js_method_code(method_name: str, method: str, path: str, requires_auth: bool) -> list:
    """Generate JavaScript method code for an endpoint"""
    # Extract path parameters
    path_params = re.findall(r'\{([^}]+)\}', path)
    
    method_code = [
        f"  async {method_name}(",
    ]
    
    # Add parameters
    if path_params:
        for param in path_params:
            method_code.append(f"    {param},")
        method_code.append("    data = null) {")
    else:
        method_code.append("    data = null) {")
    
    # Add authentication check
    if requires_auth:
        method_code.extend([
            "    this._ensureAuth();",
            ""
        ])
    
    # Build URL
    if path_params:
        url_parts = []
        remaining_path = path
        for param in path_params:
            # Create the JavaScript template string using concatenation to avoid brace conflicts
            js_template = "    const url = `" + remaining_path.replace(f'{{{param}}}', f'${{{param}}}') + "`;"
            url_parts.append(js_template)
            remaining_path = remaining_path.replace(f'{{{param}}}', f'${{param}}')
        method_code.extend(url_parts)
    else:
        method_code.append(f"    const url = `{path}`;")
    
    # Add request code
    method_code.extend([
        "",
        "    const headers = this._getAuthHeaders();",
        "",
        "    const options = {",
        f"      method: '{method.upper()}',",
        "      headers,",
    ])
    
    if method in ['post', 'put', 'patch']:
        method_code.extend([
            "      body: data ? JSON.stringify(data) : undefined,",
        ])
    
    method_code.extend([
        "    };",
        "",
        "    const response = await fetch(`${this.baseUrl}${url}`, options);",
        "    if (!response.ok) {",
        "      throw new Error(`HTTP error! status: ${response.status}`);",
        "    }",
        "    return response.json();",
        "  }",
        ""
    ])
    
    return method_code

def generate_js_readme(api_schema: dict) -> str:
    """Generate JavaScript README.md content"""
    base_url = api_schema.get("base_url", "https://api.example.com")
    auth = api_schema.get("auth", {})
    endpoints = api_schema.get("endpoints", [])
    
    readme_lines = [
        "# Generated JavaScript API SDK",
        "",
        "This SDK was automatically generated from API documentation.",
        "",
        "## Installation",
        "",
        "```bash",
        "npm install node-fetch",  # For Node.js environments
        "```",
        "",
        "## Usage",
        "",
        "```javascript",
        "const APIClient = require('./client');",
        "",
        "// Initialize the client",
    ]
    
    if auth.get("type") in ["bearer", "api_key"]:
        readme_lines.extend([
            "// Option 1: Use environment variable (recommended)",
            "// process.env.GITHUB_TOKEN = 'your_api_token_here';",
            "// const client = new APIClient('https://api.example.com');",
            "",
            "// Option 2: Pass API key directly (less secure)",
            "// const client = new APIClient('https://api.example.com', 'your-api-key');",
        ])
    else:
        readme_lines.extend([
            "// const client = new APIClient('https://api.example.com');",
        ])
    
    readme_lines.extend([
        "",
        "// Make API calls",
        "// client.getUsers().then(data => console.log(data));",
        "```",
        "",
        "## Methods",
        ""
    ])
    
    # List available methods
    for endpoint in endpoints:
        method = endpoint.get("method", "GET").lower()
        path = endpoint.get("path", "")
        method_name = generate_js_method_name(method, path)
        readme_lines.append(f"- `{method_name}()` - {method.upper()} {path}")
    
    return "\n".join(readme_lines)

def generate_js_example(api_schema: dict) -> str:
    """Generate JavaScript example usage"""
    base_url = api_schema.get("base_url", "https://api.example.com")
    auth = api_schema.get("auth", {})
    endpoints = api_schema.get("endpoints", [])
    
    example_lines = [
        "const APIClient = require('./client');",
        "",
        "// Initialize the client",
    ]
    
    if auth.get("type") in ["bearer", "api_key"]:
        example_lines.extend([
            "// Option 1: Use environment variable (recommended)",
            "// process.env.GITHUB_TOKEN = 'your_api_token_here';",
            f"const client = new APIClient('{base_url}');",
            "",
            "// Option 2: Pass API key directly (less secure)",
            "// const client = new APIClient(",
            f"//   '{base_url}',",
            "//   'your-api-key'",
            "// );",
        ])
    else:
        example_lines.extend([
            f"const client = new APIClient('{base_url}');",
        ])
    
    example_lines.extend([
        "",
        "async function example() {",
        "  try {",
        "    // Example API calls",
    ])
    
    # Add example calls for a few endpoints
    sample_endpoints = endpoints[:3]
    
    if sample_endpoints:
        for i, endpoint in enumerate(sample_endpoints):
            method = endpoint.get("method", "GET").lower()
            path = endpoint.get("path", "")
            method_name = generate_js_method_name(method, path)
            
            # Extract parameters
            path_params = re.findall(r'\{([^}]+)\}', path)
            
            if path_params:
                param_values = []
                for param in path_params:
                    if 'id' in param.lower():
                        param_values.append("'123'")
                    elif 'user' in param.lower():
                        param_values.append("'username'")
                    else:
                        param_values.append("'example'")
                
                param_str = ', '.join(param_values)
                example_lines.append(f"    const result{i+1} = await client.{method_name}({param_str});")
            else:
                example_lines.append(f"    const result{i+1} = await client.{method_name}();")
            
            example_lines.append(f"    console.log('Result {i+1}:', result{i+1});")
    else:
        example_lines.append("    // No endpoints found in schema")
    
    example_lines.extend([
        "  } catch (error) {",
        "    console.error('API Error:', error);",
        "  }",
        "}",
        "",
        "example();",
    ])
    
    return "\n".join(example_lines)

def generate_package_json(api_schema: dict) -> str:
    """Generate package.json for JavaScript SDK"""
    base_url = api_schema.get("base_url", "https://api.example.com")
    
    package_data = {
        "name": "generated-api-sdk",
        "version": "1.0.0",
        "description": "Generated API SDK",
        "main": "client.js",
        "scripts": {
            "test": "node example.js"
        },
        "dependencies": {
            "node-fetch": "^2.6.0"
        },
        "keywords": ["api", "sdk", "generated"],
        "author": "",
        "license": "MIT"
    }
    
    import json
    return json.dumps(package_data, indent=2)
