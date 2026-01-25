import requests
import json
from typing import Dict, Any, Optional

class APITester:
    def __init__(self):
        self.session = requests.Session()
    
    def test_endpoint(self, base_url: str, method: str, path: str, 
                     headers: Optional[Dict[str, str]] = None,
                     params: Optional[Dict[str, Any]] = None,
                     body: Optional[Dict[str, Any]] = None,
                     auth: Optional[Dict[str, str]] = None) -> Dict[str, Any]:
        """Test an API endpoint and return the response"""
        try:
            # Build full URL
            url = base_url.rstrip('/') + '/' + path.lstrip('/')
            
            # Prepare headers
            request_headers = {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
            
            if headers:
                request_headers.update(headers)
            
            # Add authentication if provided
            if auth:
                auth_type = auth.get('type', '').lower()
                if auth_type == 'bearer':
                    request_headers['Authorization'] = f"Bearer {auth.get('token', '')}"
                elif auth_type == 'api_key':
                    scheme = auth.get('scheme', 'Authorization')
                    request_headers[scheme] = auth.get('token', '')
            
            # Make request
            response = self.session.request(
                method=method.upper(),
                url=url,
                headers=request_headers,
                params=params,
                json=body if body and method.upper() in ['POST', 'PUT', 'PATCH'] else None
            )
            
            # Parse response
            try:
                response_data = response.json()
            except:
                response_data = response.text
            
            return {
                "success": True,
                "status_code": response.status_code,
                "headers": dict(response.headers),
                "data": response_data,
                "url": url,
                "method": method.upper(),
                "request_headers": request_headers,
                "request_body": body,
                "request_params": params
            }
            
        except requests.exceptions.RequestException as e:
            return {
                "success": False,
                "error": str(e),
                "url": url if 'url' in locals() else base_url + path,
                "method": method.upper()
            }
        except Exception as e:
            return {
                "success": False,
                "error": f"Unexpected error: {str(e)}",
                "url": url if 'url' in locals() else base_url + path,
                "method": method.upper()
            }
    
    def test_schema_endpoints(self, api_schema: Dict[str, Any], 
                             auth: Optional[Dict[str, str]] = None) -> Dict[str, Any]:
        """Test all endpoints in an API schema"""
        base_url = api_schema.get("base_url", "")
        endpoints = api_schema.get("endpoints", [])
        
        results = {}
        
        for i, endpoint in enumerate(endpoints):
            method = endpoint.get("method", "GET")
            path = endpoint.get("path", "")
            
            # Test endpoint
            result = self.test_endpoint(
                base_url=base_url,
                method=method,
                path=path,
                auth=auth
            )
            
            results[f"endpoint_{i+1}"] = {
                "method": method,
                "path": path,
                "result": result
            }
        
        return {
            "base_url": base_url,
            "total_endpoints": len(endpoints),
            "results": results
        }

# Global instance
api_tester = APITester()
