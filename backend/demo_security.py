#!/usr/bin/env python3
"""
Demonstration of secure SDK usage
"""

import os
import subprocess
import tempfile
import zipfile
import io
from services.sdk_generator import generate_sdk_package

def demo_secure_sdk():
    """Demonstrate secure SDK usage"""
    
    print("🔐 Secure SDK Authentication Demo")
    print("=" * 50)
    
    # Generate SDK for GitHub API
    github_schema = {
        'base_url': 'https://api.github.com',
        'auth': {'type': 'bearer', 'location': 'header'},
        'endpoints': [
            {'method': 'GET', 'path': '/user'},
            {'method': 'GET', 'path': '/user/repos'}
        ]
    }
    
    print("1. Generating secure SDK package...")
    zip_data = generate_sdk_package(github_schema)
    
    # Extract to temporary directory
    with tempfile.TemporaryDirectory() as temp_dir:
        with zipfile.ZipFile(io.BytesIO(zip_data), 'r') as zip_file:
            zip_file.extractall(temp_dir)
        
        print(f"2. SDK extracted to: {temp_dir}")
        
        # Show example.py content
        with open(f"{temp_dir}/example.py", 'r') as f:
            example_content = f.read()
        
        print("\n3. Generated example.py (secure version):")
        print("-" * 40)
        print(example_content)
        print("-" * 40)
        
        # Show README security section
        with open(f"{temp_dir}/README.md", 'r', encoding='utf-8') as f:
            readme_content = f.read()
        
        # Extract security section
        security_start = readme_content.find("## 🔐 Security")
        security_end = readme_content.find("## Error Handling")
        if security_start != -1 and security_end != -1:
            security_section = readme_content[security_start:security_end]
            print("\n4. README Security Section:")
            print("-" * 40)
            print(security_section)
            print("-" * 40)
        
        print("\n5. Usage Instructions:")
        print("   # Set environment variable:")
        print("   export GITHUB_TOKEN=<YOUR_GITHUB_TOKEN_HERE>")
        print("   ")
        print("   # Run the example:")
        print("   python example.py")
        print("   ")
        print("   # The SDK will automatically use the token!")
        
        print("\n✅ Security Features:")
        print("   • No hardcoded API keys")
        print("   • Environment variable support")
        print("   • Clear error messages for missing auth")
        print("   • Parameter priority (explicit > environment)")
        print("   • Security warnings in documentation")

if __name__ == "__main__":
    demo_secure_sdk()
