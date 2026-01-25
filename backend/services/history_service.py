from typing import Dict, List, Any, Optional
from datetime import datetime
import uuid


class GenerationHistory:
    def __init__(self):
        self.generations: List[Dict[str, Any]] = []
    
    def add_generation(self, api_schema: dict, language: str, url: str = None) -> str:
        generation_id = str(uuid.uuid4())
        
        generation = {
            "id": generation_id,
            "timestamp": datetime.now().isoformat(),
            "api_schema": api_schema,
            "language": language,
            "url": url,
            "base_url": api_schema.get("base_url", ""),
            "endpoint_count": len(api_schema.get("endpoints", [])),
            "has_auth": bool(api_schema.get("auth", {}).get("type"))
        }
        
        self.generations.insert(0, generation)
        
        if len(self.generations) > 50:
            self.generations = self.generations[:50]
        
        return generation_id
    
    def get_history(self, limit: int = 20) -> List[Dict[str, Any]]:
        return self.generations[:limit]
    
    def get_generation(self, generation_id: str) -> Optional[Dict[str, Any]]:
        return next((gen for gen in self.generations if gen["id"] == generation_id), None)
    
    def delete_generation(self, generation_id: str) -> bool:
        for i, generation in enumerate(self.generations):
            if generation["id"] == generation_id:
                del self.generations[i]
                return True
        return False
    
    def clear_history(self) -> None:
        self.generations.clear()


history_service = GenerationHistory()
