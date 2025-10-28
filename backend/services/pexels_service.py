import requests
import logging
from typing import List, Dict

logger = logging.getLogger(__name__)

class PexelsService:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.base_url = "https://api.pexels.com/v1"
    
    async def search_photos(self, query: str, per_page: int = 5) -> List[Dict]:
        """Search for photos on Pexels"""
        try:
            headers = {
                "Authorization": self.api_key
            }
            
            params = {
                "query": query,
                "per_page": per_page,
                "orientation": "landscape"
            }
            
            response = requests.get(
                f"{self.base_url}/search",
                headers=headers,
                params=params
            )
            
            if response.status_code == 200:
                data = response.json()
                photos = []
                
                for photo in data.get("photos", []):
                    photos.append({
                        "id": photo["id"],
                        "photographer": photo["photographer"],
                        "url": photo["url"],
                        "src": {
                            "original": photo["src"]["original"],
                            "large": photo["src"]["large"],
                            "medium": photo["src"]["medium"],
                            "small": photo["src"]["small"]
                        },
                        "alt": photo.get("alt", query)
                    })
                
                return photos
            else:
                logger.error(f"Pexels API error: {response.status_code}")
                return []
        except Exception as e:
            logger.error(f"Pexels search error: {str(e)}")
            return []