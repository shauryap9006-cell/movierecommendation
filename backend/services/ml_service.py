import pickle
import os
import pandas as pd
from typing import List

class MLService:
    def __init__(self):
        self.model = None
        self.vectorizer = None
        self.label_encoder = None
        self.dataset = None
        self.load_artifacts()

    def load_artifacts(self):
        models_dir = os.path.join("ml", "saved_models")
        data_path = os.path.join("ml", "data", "imdb_dataset.csv")
        
        try:
            self.model = pickle.load(open(os.path.join(models_dir, 'model.pkl'), 'rb'))
            self.vectorizer = pickle.load(open(os.path.join(models_dir, 'vectorizer.pkl'), 'rb'))
            self.label_encoder = pickle.load(open(os.path.join(models_dir, 'label_encoder.pkl'), 'rb'))
            self.dataset = pd.read_csv(data_path)
            print("ML artifacts and dataset loaded successfully.")
        except Exception as e:
            print(f"Error loading ML artifacts: {e}")

    async def get_ml_recommendations(self, mood: str, top_n: int = 20) -> List[dict]:
        # Strategy: Fetch high-quality live data from TMDB instead of local CSV
        from ml.assign_moods import MOOD_MAPPING
        from backend.services.tmdb_service import tmdb_service
        import random
        
        mood_genres = []
        if mood.lower() == "random":
            # If random, we don't filter by genres, just get popular movies
            mood_genres = [] # Means discover_movies will need to handle this
        else:
            # Normalize mood key
            mood_genres = MOOD_MAPPING.get(mood, [])
            if not mood_genres:
                # Try partial matching if full match fails
                for key in MOOD_MAPPING.keys():
                    if mood.lower() in key.lower():
                        mood_genres = MOOD_MAPPING[key]
                        break
        
        # If not random AND no genres found, return empty
        if mood.lower() != "random" and not mood_genres:
            return []

        # Get varied results by picking a random page (1-5)
        random_page = random.randint(1, 5)
        raw_movies = await tmdb_service.discover_movies(mood_genres, page=random_page)
        
        if not raw_movies:
            # Fallback to page 1 if random page is empty
            raw_movies = await tmdb_service.discover_movies(mood_genres, page=1)
            
        # Shuffle the results on the page
        random.shuffle(raw_movies)
        
        # Transform TMDB results to match the expected format
        formatted_movies = []
        for m in raw_movies[:top_n]:
            formatted_movies.append({
                "tmdb_id": m.get("id"),
                "title": m.get("title"),
                "vote_average": m.get("vote_average", 0.0),
                "release_date": m.get("release_date"),
                "overview": m.get("overview", ""),
                "poster_path": m.get("poster_path")
            })
            
        return formatted_movies

ml_service = MLService()
