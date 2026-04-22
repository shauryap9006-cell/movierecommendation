import os
import httpx
from datetime import datetime
from typing import Optional, List, Dict
from backend.db.mongo import get_database
from backend.models.schemas import MovieCache
from dotenv import load_dotenv

load_dotenv()

TMDB_API_KEY = os.getenv("TMDB_API_KEY")
TMDB_READ_ACCESS_TOKEN = os.getenv("TMDB_READ_ACCESS_TOKEN")
BASE_URL = os.getenv("TMDB_BASE_URL", "https://api.themoviedb.org/3")

class TMDBService:
    def __init__(self):
        self.api_key = TMDB_API_KEY
        self.access_token = TMDB_READ_ACCESS_TOKEN
        self.http_timeout = httpx.Timeout(15.0, connect=5.0)
        self.headers = {
            "accept": "application/json",
            "Authorization": f"Bearer {self.access_token}"
        } if self.access_token else {"accept": "application/json"}
        
        # TMDB Genre IDs
        self.GENRE_MAP = {
            "Action": 28, "Adventure": 12, "Animation": 16, "Comedy": 35, 
            "Crime": 80, "Documentary": 99, "Drama": 18, "Family": 10751, 
            "Fantasy": 14, "History": 36, "Horror": 27, "Music": 10402, 
            "Mystery": 9648, "Romance": 10749, "Science Fiction": 878, 
            "TV Movie": 10770, "Thriller": 53, "War": 10752, "Western": 37
        }

        # Mood-based Discovery Config
        self.MOOD_DISCOVERY_CONFIG = {
            "happy": {
                "with_genres": "35,10751", 
                "sort_by": "vote_average.desc", 
                "vote_count.gte": 500,
                "with_original_language": "en"
            },
            "tense": {
                "with_genres": "53,9648", 
                "sort_by": "popularity.desc",
                "with_keywords": "9748|9826|10330" # thriller, suspense, intrigue
            },
            "sad": {
                "with_genres": "18", 
                "sort_by": "vote_average.desc", 
                "vote_count.gte": 1000,
                "with_keywords": "9672" # tearjerker
            },
            "adventurous": {
                "with_genres": "12,14", 
                "sort_by": "popularity.desc",
                "with_keywords": "4414|156030" # adventure, quest
            },
            "cinematic": {
                "with_genres": "18,878",
                "sort_by": "vote_average.desc",
                "vote_count.gte": 2000,
                "certification_country": "US",
                "certification": "PG-13"
            }
        }

    async def get_movie_details(self, tmdb_id: int) -> Optional[Dict]:
        db = get_database()
        
        # 1. Check cache first (if DB is available)
        if db is not None:
            try:
                cached_movie = await db.movies_cache.find_one({"tmdb_id": tmdb_id})
                if cached_movie:
                    print(f"Cache hit for movie {tmdb_id}")
                    return cached_movie
            except Exception as e:
                print(f"MongoDB cache entry fetch failed: {e}. Bypassing cache.")

        # 2. Fetch from TMDB API if not in cache or DB down
        if not self.api_key and not self.access_token:
            print("TMDB API key or Access Token missing.")
            return None

        async with httpx.AsyncClient(timeout=self.http_timeout, trust_env=False) as client:
            url = f"{BASE_URL}/movie/{tmdb_id}"
            params = {"language": "en-US"}
            if self.api_key:
                params["api_key"] = self.api_key
            
            response = await client.get(url, params=params, headers=self.headers)
            
            if response.status_code == 200:
                data = response.json()
                
                # Transform to our MovieCache schema
                movie_data = {
                    "tmdb_id": data["id"],
                    "title": data["title"],
                    "genres": [g["name"] for g in data.get("genres", [])],
                    "overview": data.get("overview", ""),
                    "poster_path": data.get("poster_path"),
                    "vote_average": data.get("vote_average", 0.0),
                    "release_date": data.get("release_date"),
                    "mood_tags": [], 
                    "cached_at": datetime.now()
                }
                
                # 3. Save to cache (if DB is available)
                if db is not None:
                    try:
                        await db.movies_cache.update_one(
                            {"tmdb_id": tmdb_id},
                            {"$set": movie_data},
                            upsert=True
                        )
                    except Exception as e:
                        print(f"Failed to update MongoDB cache: {e}")
                        
                return movie_data
                
            return None

    async def search_movies(self, query: str) -> List[Dict]:
        if not self.api_key and not self.access_token:
            return []

        async with httpx.AsyncClient(timeout=self.http_timeout, trust_env=False) as client:
            url = f"{BASE_URL}/search/movie"
            params = {"query": query, "language": "en-US"}
            if self.api_key:
                params["api_key"] = self.api_key
                
            response = await client.get(url, params=params, headers=self.headers)
            
            if response.status_code == 200:
                return response.json().get("results", [])
            return []

    async def discover_movies(self, genre_names: List[str] = [], page: int = 1, mood: Optional[str] = None) -> List[Dict]:
        if not self.api_key and not self.access_token:
            return []
            
        params = {
            "include_adult": "false",
            "page": page,
            "language": "en-US",
            "sort_by": "popularity.desc"
        }

        if mood and mood in self.MOOD_DISCOVERY_CONFIG:
            params.update(self.MOOD_DISCOVERY_CONFIG[mood])
        elif genre_names:
            genre_ids = [str(self.GENRE_MAP[g]) for g in genre_names if g in self.GENRE_MAP]
            if genre_ids:
                params["with_genres"] = ",".join(genre_ids)
                
        if self.api_key:
            params["api_key"] = self.api_key
            
        async with httpx.AsyncClient(timeout=self.http_timeout, trust_env=False) as client:
            url = f"{BASE_URL}/discover/movie"
            response = await client.get(url, params=params, headers=self.headers)
            
            if response.status_code == 200:
                return response.json().get("results", [])
            return []

    async def get_movie_recommendations(self, tmdb_id: int) -> List[Dict]:
        """Fetches movies recommended by TMDB based on a reference movie ID."""
        if not self.api_key and not self.access_token:
            return []

        async with httpx.AsyncClient(timeout=self.http_timeout, trust_env=False) as client:
            url = f"{BASE_URL}/movie/{tmdb_id}/recommendations"
            params = {"language": "en-US"}
            if self.api_key:
                params["api_key"] = self.api_key
                
            response = await client.get(url, params=params, headers=self.headers)
            
            if response.status_code == 200:
                return response.json().get("results", [])
            return []

    async def get_similar_movies(self, tmdb_id: int) -> List[Dict]:
        """Fetches movies from TMDB's dedicated similar-titles endpoint."""
        if not self.api_key and not self.access_token:
            return []

        async with httpx.AsyncClient(timeout=self.http_timeout, trust_env=False) as client:
            url = f"{BASE_URL}/movie/{tmdb_id}/similar"
            params = {"language": "en-US"}
            if self.api_key:
                params["api_key"] = self.api_key

            response = await client.get(url, params=params, headers=self.headers)

            if response.status_code == 200:
                return response.json().get("results", [])
            return []

    async def get_movie_credits(self, tmdb_id: int) -> Dict:
        """Fetches cast and crew for a movie."""
        if not self.api_key and not self.access_token:
            return {"cast": [], "crew": []}

        async with httpx.AsyncClient(timeout=self.http_timeout, trust_env=False) as client:
            url = f"{BASE_URL}/movie/{tmdb_id}/credits"
            params = {"language": "en-US"}
            if self.api_key:
                params["api_key"] = self.api_key
                
            response = await client.get(url, params=params, headers=self.headers)
            
            if response.status_code == 200:
                return response.json()
            return {"cast": [], "crew": []}

tmdb_service = TMDBService()
