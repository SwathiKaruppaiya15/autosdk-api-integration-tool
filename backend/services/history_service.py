from typing import Dict, List, Any, Optional
from datetime import datetime
import uuid

class GenerationHistory:
    def __init__(self):
        self.generations: List[Dict[str, Any]] = []
    
    def add_generation(self, api_schema: dict, language: str, url: str = None) -> str:
        """Add a new SDK generation to history"""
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
        
        self.generations.insert(0, generation)  # Add to beginning
        
        # Keep only last 50 generations
        if len(self.generations) > 50:
            self.generations = self.generations[:50]
        
        return generation_id
    
    def get_history(self, limit: int = 20) -> List[Dict[str, Any]]:
        """Get generation history"""
        return self.generations[:limit]
    
    def get_generation(self, generation_id: str) -> Optional[Dict[str, Any]]:
        """Get specific generation by ID"""
        for generation in self.generations:
            if generation["id"] == generation_id:
                return generation
        return None
    
    def delete_generation(self, generation_id: str) -> bool:
        """Delete generation by ID"""
        for i, generation in enumerate(self.generations):
            if generation["id"] == generation_id:
                del self.generations[i]
                return True
        return False
    
    def clear_history(self) -> None:
        """Clear all generation history"""
        self.generations.clear()

# Global instance
history_service = GenerationHistory()
