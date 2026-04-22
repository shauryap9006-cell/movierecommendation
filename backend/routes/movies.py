from fastapi import APIRouter, HTTPException, Query
from backend.services.tmdb_service import tmdb_service
from typing import List

router = APIRouter()

@router.get("/movie/{tmdb_id}")
async def get_movie(tmdb_id: int):
    movie = await tmdb_service.get_movie_details(tmdb_id)
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    
    # Add full poster URL
    if movie.get("poster_path"):
        movie["poster_url"] = f"https://image.tmdb.org/t/p/w500{movie['poster_path']}"
    
    return movie

@router.get("/trending")
async def get_trending():
    # MoodFlick is mood-based, so "trending" is now "cinematic discovery"
    results = await tmdb_service.discover_movies([], page=1, mood="cinematic")
    for movie in results:
        # Normalize ID for frontend consistency
        movie["tmdb_id"] = movie.get("id")
        if movie.get("poster_path"):
            # Using w342 for slightly better poster quality in the marquee
            movie["poster_url"] = f"https://image.tmdb.org/t/p/w342{movie['poster_path']}"
    return results[:20]

@router.get("/search")
async def search_movies(q: str = Query(..., min_length=1)):
    results = await tmdb_service.search_movies(q)
    
    # Normalize IDs and posters
    for movie in results:
        movie["tmdb_id"] = movie.get("id")
        if movie.get("poster_path"):
            movie["poster_url"] = f"https://image.tmdb.org/t/p/w200{movie['poster_path']}"
            
    return results
