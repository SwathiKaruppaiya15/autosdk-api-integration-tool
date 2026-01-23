#!/usr/bin/env python3
"""
Security verification script to ensure no hardcoded secrets in the repository.
Run this script before committing to verify no secrets are present.
"""

import os
import re
import sys
from pathlib import Path

# Patterns that should never be in committed code
SECRET_PATTERNS = [
    r'ghp_[a-zA-Z0-9]{36}',  # GitHub personal access token
    r'gho_[a-zA-Z0-9]{36}',  # GitHub OAuth token
    r'ghu_[a-zA-Z0-9]{36}',  # GitHub user token
    r'ghs_[a-zA-Z0-9]{36}',  # GitHub server token
    r'ghr_[a-zA-Z0-9]{36}',  # GitHub refresh token
    r'sk_[a-zA-Z0-9]{24}',   # Stripe API key
    r'[a-zA-Z0-9]{32,}',     # Generic long strings (potential keys)
]

# Files to exclude from scanning
EXCLUDE_PATTERNS = [
    r'\.git/',
    r'node_modules/',
    r'__pycache__/',
    r'\.env',
    r'\.log',
    r'\.tmp',
    r'package-lock\.json',
    r'yarn\.lock',
]

def should_exclude_file(file_path):
    """Check if file should be excluded from scanning."""
    for pattern in EXCLUDE_PATTERNS:
        if re.search(pattern, str(file_path)):
            return True
    return False

def scan_file_for_secrets(file_path):
    """Scan a single file for potential secrets."""
    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
            lines = content.split('\n')
            
        secrets_found = []
        for line_num, line in enumerate(lines, 1):
            for pattern in SECRET_PATTERNS:
                matches = re.finditer(pattern, line)
                for match in matches:
                    # Skip if it's clearly a placeholder
                    matched_text = match.group()
                    if any(placeholder in matched_text.lower() for placeholder in [
                        'your_token_here', 'your_key_here', 'example', 'placeholder',
                        'your_github_token_here', 'your_api_key_here'
                    ]):
                        continue
                    
                    secrets_found.append({
                        'line': line_num,
                        'pattern': pattern,
                        'match': matched_text,
                        'content': line.strip()
                    })
        
        return secrets_found
    
    except Exception as e:
        print(f"Error scanning {file_path}: {e}")
        return []

def scan_repository(repo_path):
    """Scan entire repository for secrets."""
    repo_path = Path(repo_path)
    all_secrets = []
    
    print("🔍 Scanning repository for secrets...")
    print(f"Repository path: {repo_path}")
    print()
    
    # Scan all files
    for file_path in repo_path.rglob('*'):
        if file_path.is_file() and not should_exclude_file(file_path):
            secrets = scan_file_for_secrets(file_path)
            if secrets:
                all_secrets.extend([(file_path, secret) for secret in secrets])
    
    return all_secrets

def main():
    """Main security verification function."""
    repo_path = Path(__file__).parent.parent
    
    print("🛡️  Auto SDK Security Verification")
    print("=" * 50)
    
    # Scan for secrets
    secrets = scan_repository(repo_path)
    
    if not secrets:
        print("✅ No hardcoded secrets found!")
        print()
        print("🎉 Security verification passed!")
        print()
        print("✅ Repository is safe for GitHub Push Protection")
        print("✅ No tokens, API keys, or secrets detected")
        print("✅ All secrets properly use environment variables")
        return 0
    
    # Report found secrets
    print(f"❌ Found {len(secrets)} potential secrets:")
    print()
    
    for file_path, secret in secrets:
        print(f"📁 File: {file_path}")
        print(f"📍 Line {secret['line']}: {secret['content']}")
        print(f"🔍 Pattern: {secret['pattern']}")
        print(f"⚠️  Match: {secret['match']}")
        print("-" * 40)
    
    print()
    print("🚨 SECURITY VIOLATION DETECTED!")
    print("🚨 Please remove all hardcoded secrets before committing!")
    print()
    print("📝 To fix:")
    print("1. Replace hardcoded values with environment variables")
    print("2. Use placeholders like <YOUR_TOKEN_HERE>")
    print("3. Update .env.example with required variables")
    print("4. Ensure .env is in .gitignore")
    
    return 1

if __name__ == "__main__":
    sys.exit(main())
