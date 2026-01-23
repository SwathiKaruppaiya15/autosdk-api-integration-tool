# generated_sdk.py  (THIS IS OUTPUT, NOT BACKEND)

import requests
from typing import Dict, Any

class APIClient:
    def __init__(self, base_url: str = None, api_key: str = None):
        self.base_url = base_url or 'http://127.0.0.1:9000'
        self.session = requests.Session()

    def get_users(self, params: Dict[str, Any] = None):
        url = f'{self.base_url}/users'
        response = self.session.get(url, params=params)
        return response.json()
