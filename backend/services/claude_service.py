import os
import json
from typing import List, Dict
from anthropic import Anthropic
from dotenv import load_dotenv

load_dotenv()

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")

class ClaudeService:
    def __init__(self):
        self.client = Anthropic(api_key=ANTHROPIC_API_KEY) if ANTHROPIC_API_KEY else None

    async def resolve_movie_title(self, query: str) -> str:
        if not self.client:
            return query

        prompt = f"""
        Identify the single most likely intended movie title for the following query.
        Query: "{query}"
        
        Rules:
        1. If it's a correct title, return it as is. 
        2. If it's misspelled (e.g., "The Matrx"), return the correct title ("The Matrix").
        3. If it's a description (e.g., "movie with blue people"), return the title ("Avatar").
        4. Return ONLY the title string, no quotes, no explanation. 
        5. If you are completely unsure, return "I don't know".
        """

        try:
            response = self.client.messages.create(
                model="claude-3-5-sonnet-20240620",
                max_tokens=60,
                messages=[{"role": "user", "content": prompt}]
            )
            resolved = response.content[0].text.strip().replace('"', '').replace("'", "")
            if resolved.lower() == "i don't know":
                return query
            return resolved
        except Exception as e:
            print(f"Error resolving title: {e}")
            return query

    async def enhance_recommendations(self, mood: str, movies: List[Dict]) -> List[Dict]:
        if not self.client:
            print("Claude API key not found. Returning raw recommendations.")
            import random
            shuffled_movies = movies.copy()
            random.shuffle(shuffled_movies)
            return [
                {
                    "tmdb_id": m.get("id"),
                    "title": m.get("title"),
                    "reason": f"A great match for your {mood} mood!",
                    "poster_path": m.get("poster_path"),
                    "vote_average": m.get("vote_average"),
                    "release_date": m.get("release_date"),
                    "overview": m.get("overview")
                }
                for m in shuffled_movies[:10]
            ]

        # Prepare movie list for the prompt
        movie_context = "\n".join([
            f"- {m['title']} (ID: {m['id']}): {m['overview'][:200]}..."
            for m in movies
        ])

        prompt = f"""
        User's current mood: {mood}
        
        System: You are an expert movie curator. Below is a list of candidate movies based on this mood.
        Select the TOP 10 best matches. For each, provide a short, catchy, and personalized reason why it matches 
        this specific mood (max 150 characters).
        
        Candidate Movies:
        {movie_context}
        
        Return ONLY a JSON array of objects with these keys: 
        "tmdb_id", "title", "reason"
        
        Example format:
        [
          {{"tmdb_id": 123, "title": "Movie Title", "reason": "Since you're feeling adventurous, this fast-paced thriller will keep you on the edge of your seat!"}}
        ]
        """

        try:
            response = self.client.messages.create(
                model="claude-3-5-sonnet-20240620", # Using current best model
                max_tokens=1500,
                system="You return only JSON.",
                messages=[{"role": "user", "content": prompt}]
            )
            
            # Extract JSON from response
            content = response.content[0].text
            # Basic cleanup in case Claude wraps it in markdown blocks
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0]
            
            enhanced_info = json.loads(content)
            
            # Merge with original movie metadata
            final_list = []
            for item in enhanced_info:
                original = next((m for m in movies if str(m['id']) == str(item['tmdb_id'])), None)
                if original:
                    final_list.append({
                        "tmdb_id": int(item['tmdb_id']),
                        "title": item['title'],
                        "reason": item['reason'],
                        "poster_path": original.get("poster_path"),
                        "vote_average": original.get("vote_average"),
                        "release_date": original.get("release_date"),
                        "overview": original.get("overview")
                    })
            
            return final_list[:10]
            
        except Exception as e:
            print(f"Error calling Claude API: {e}")
            # Fallback to simple mapping if API fails
            return [
                {
                    "tmdb_id": m.get("id"),
                    "title": m.get("title"),
                    "reason": f"A classic choice for the {mood} mood.",
                    "poster_path": m.get("poster_path")
                }
                for m in movies[:10]
            ]

    async def enhance_similarity(self, reference_movie: str, movies: List[Dict], reference_credits: Dict = None) -> List[Dict]:
        if not self.client:
            return [
                {
                    "tmdb_id": m.get("id"),
                    "title": m.get("title"),
                    "reason": f"Similar vibes to {reference_movie}!",
                    "poster_path": m.get("poster_path"),
                    "vote_average": m.get("vote_average"),
                    "release_date": m.get("release_date"),
                    "overview": m.get("overview")
                }
                for m in movies[:10]
            ]

        # Extract director and top cast
        director = next((c["name"] for c in reference_credits.get("crew", []) if c["job"] == "Director"), "Unknown Director") if reference_credits else "Unknown Director"
        top_cast = [c["name"] for c in reference_credits.get("cast", [])[:3]] if reference_credits else []
        cast_str = ", ".join(top_cast) if top_cast else "N/A"

        movie_context = "\n".join([
            f"- {m['title']} (ID: {m['id']}): {m['overview'][:200]}..."
            for m in movies
        ])

        prompt = f"""
        Reference Movie: {reference_movie}
        Directed by: {director}
        Starring: {cast_str}
        
        System: You are an expert movie analyst. Below is a list of candidate movies similar to the reference movie.
        For each, provide a specific, intelligent reason WHY it is similar to {reference_movie}. 
        Focus on shared themes, directorial style, pacing, cast overlap, or specific plot elements. (max 150 characters).
        If the director or main actors are the same, definitely mention that!
        
        Candidate Movies:
        {movie_context}
        
        Return ONLY a JSON array of objects with these keys: 
        "tmdb_id", "title", "reason"
        """

        try:
            response = self.client.messages.create(
                model="claude-3-5-sonnet-20240620",
                max_tokens=1500,
                system="You return only JSON.",
                messages=[{"role": "user", "content": prompt}]
            )
            
            content = response.content[0].text
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0]
            
            enhanced_info = json.loads(content)
            
            final_list = []
            for item in enhanced_info:
                original = next((m for m in movies if str(m['id']) == str(item['tmdb_id'])), None)
                if original:
                    final_list.append({
                        "tmdb_id": int(item['tmdb_id']),
                        "title": item['title'],
                        "reason": item['reason'],
                        "poster_path": original.get("poster_path"),
                        "vote_average": original.get("vote_average"),
                        "release_date": original.get("release_date"),
                        "overview": original.get("overview")
                    })
            
            return final_list[:10]
            
        except Exception as e:
            print(f"Error calling Claude API for similarity: {e}")
            return [
                {
                    "tmdb_id": m.get("id"),
                    "title": m.get("title"),
                    "reason": f"Shared themes with {reference_movie}.",
                    "poster_path": m.get("poster_path")
                }
                for m in movies[:10]
            ]

claude_service = ClaudeService()
