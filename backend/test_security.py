#!/usr/bin/env python3
"""
Test script to verify secure authentication handling in generated SDK
"""

import os
import tempfile
import zipfile
import io
import sys
from services.sdk_generator import generate_sdk_package

def test_secure_authentication():
    """Test that the generated SDK handles authentication securely"""
    
    # Test schema with bearer authentication
    test_schema = {
        'base_url': 'https://api.github.com',
        'auth': {'type': 'bearer', 'location': 'header'},
        'endpoints': [
            {'method': 'GET', 'path': '/user'},
            {'method': 'GET', 'path': '/user/repos'}
        ]
    }
    
    # Generate SDK package
    zip_data = generate_sdk_package(test_schema)
    
    # Extract to temporary directory
    with tempfile.TemporaryDirectory() as temp_dir:
        with zipfile.ZipFile(io.BytesIO(zip_data), 'r') as zip_file:
            zip_file.extractall(temp_dir)
        
        # Add temp directory to Python path
        sys.path.insert(0, temp_dir)
        
        try:
            from client import APIClient
            
            # Test 1: No environment variable set - should raise error
            print("Test 1: No GITHUB_TOKEN set")
            if 'GITHUB_TOKEN' in os.environ:
                del os.environ['GITHUB_TOKEN']
            
            try:
                client = APIClient()
                print("❌ FAIL: Should have raised ValueError for missing token")
                return False
            except ValueError as e:
                if "API key required" in str(e):
                    print("✅ PASS: Correctly raised ValueError for missing token")
                else:
                    print(f"❌ FAIL: Wrong error message: {e}")
                    return False
            
            # Test 2: Environment variable set - should work
            print("\nTest 2: GITHUB_TOKEN set")
            os.environ['GITHUB_TOKEN'] = 'test_token_123'
            
            try:
                client = APIClient()
                print("✅ PASS: Client created with environment variable")
                
                # Verify the token is stored
                if client.api_key == 'test_token_123':
                    print("✅ PASS: Token correctly loaded from environment")
                else:
                    print(f"❌ FAIL: Token not loaded correctly: {client.api_key}")
                    return False
                    
            except Exception as e:
                print(f"❌ FAIL: Should not raise error with token set: {e}")
                return False
            
            # Test 3: Explicit API key parameter
            print("\nTest 3: Explicit API key parameter")
            try:
                client = APIClient(api_key='explicit_token_456')
                if client.api_key == 'explicit_token_456':
                    print("✅ PASS: Explicit token parameter works")
                else:
                    print(f"❌ FAIL: Explicit token not set correctly: {client.api_key}")
                    return False
            except Exception as e:
                print(f"❌ FAIL: Should not raise error with explicit token: {e}")
                return False
            
            # Test 4: Priority - explicit parameter over environment
            print("\nTest 4: Parameter priority over environment")
            os.environ['GITHUB_TOKEN'] = 'env_token'
            try:
                client = APIClient(api_key='param_token')
                if client.api_key == 'param_token':
                    print("✅ PASS: Parameter token takes priority over environment")
                else:
                    print(f"❌ FAIL: Priority incorrect: {client.api_key}")
                    return False
            except Exception as e:
                print(f"❌ FAIL: Should not raise error: {e}")
                return False
            
            print("\n🎉 All security tests passed!")
            return True
            
        finally:
            # Clean up
            if temp_dir in sys.path:
                sys.path.remove(temp_dir)

if __name__ == "__main__":
    success = test_secure_authentication()
    sys.exit(0 if success else 1)
