from fastapi import APIRouter, Header, HTTPException, Query
from backend.services.ml_service import ml_service
from backend.services.claude_service import claude_service
from backend.services.tmdb_service import tmdb_service
from typing import Optional

router = APIRouter()

@router.get("/recommend")
async def get_recommendations(
    mood: str = Query(..., description="The user's current mood"),
    x_session_id: Optional[str] = Header(None)
):
    """
    1. Get candidate movies from ML service
    2. Enhance with Claude AI (re-ranking and reasoning)
    3. Return final list of 10 movies
    """
    print(f"Generating recommendations for mood: {mood}")
    
    # 1. ML Stage (Now Async & Live TMDB)
    candidates = await ml_service.get_ml_recommendations(mood)
    if not candidates:
        raise HTTPException(status_code=404, detail="No recommendations found for this mood.")
    
    # 2. Claude Enhancement Stage
    enhanced_movies = await claude_service.enhance_recommendations(mood, candidates)
    
    # 3. TMDB Details (ensure we have posters)
    final_output = []
    for m in enhanced_movies:
        # Use TMDB ID to get fresh details (especially posters)
        tmdb_id = m.get("tmdb_id") or m.get("id")
        tmdb_data = await tmdb_service.get_movie_details(int(tmdb_id)) if tmdb_id else None
        
        poster_path = tmdb_data.get("poster_path") if tmdb_data else m.get("poster_path")
        full_poster_url = f"https://image.tmdb.org/t/p/w500{poster_path}" if poster_path else None
        
        final_output.append({
            "tmdb_id": tmdb_id,
            "title": m.get("title"),
            "reason": m.get("reason"),
            "poster_url": full_poster_url,
            "vote_average": tmdb_data.get("vote_average") if tmdb_data else m.get("vote_average", 0),
            "release_date": tmdb_data.get("release_date") if tmdb_data else m.get("release_date"),
            "overview": tmdb_data.get("overview") if tmdb_data else m.get("overview"),
            "genres": tmdb_data.get("genres") if tmdb_data else []
        })
        
    return {"mood": mood, "recommendations": final_output}

@router.get("/similar-discovery")
async def get_similar_discovery(
    title: str = Query(..., description="The movie to find similarities for")
):
    """
    1. Search for the reference movie to get its ID
    2. Get similar titles from TMDB
    3. Enhance with Claude AI reasoning
    """
    # 0. AI resolution (Spell correction/Intent)
    resolved_title = await claude_service.resolve_movie_title(title)
    if resolved_title != title:
        print(f"AI resolved query '{title}' to '{resolved_title}'")
    
    # 1. Search for the reference movie
    try:
        search_results = await tmdb_service.search_movies(resolved_title)
    except Exception as e:
        print(f"TMDB search failed for '{resolved_title}': {e}")
        raise HTTPException(status_code=503, detail="TMDB search is unavailable right now.")
    
    # Fallback to raw title if search fails
    if not search_results and resolved_title != title:
        try:
            search_results = await tmdb_service.search_movies(title)
        except Exception as e:
            print(f"TMDB fallback search failed for '{title}': {e}")
            raise HTTPException(status_code=503, detail="TMDB search is unavailable right now.")
    if not search_results:
        raise HTTPException(status_code=404, detail=f"Reference movie '{title}' not found.")
    
    reference = search_results[0]
    ref_id = reference["id"]
    ref_title = reference["title"]
    
    # 2. Get similar titles first, then fall back to TMDB recommendations
    candidates = []
    try:
        candidates = await tmdb_service.get_similar_movies(ref_id)
    except Exception as e:
        print(f"TMDB similar lookup failed for {ref_id}: {e}")

    if not candidates:
        try:
            candidates = await tmdb_service.get_movie_recommendations(ref_id)
        except Exception as e:
            print(f"TMDB recommendations lookup failed for {ref_id}: {e}")

    try:
        ref_credits = await tmdb_service.get_movie_credits(ref_id)
    except Exception as e:
        print(f"TMDB credits lookup failed for {ref_id}: {e}")
        ref_credits = {"cast": [], "crew": []}
    
    if not candidates:
        # Fallback: if no recommendations, try searching by primary genre
        movie_details = await tmdb_service.get_movie_details(ref_id)
        genres = movie_details.get("genres", []) if movie_details else []
        if genres:
             candidates = await tmdb_service.discover_movies([genres[0]])
        
    if not candidates:
        raise HTTPException(status_code=404, detail="No similar movies found.")
        
    # 3. Enhance with Claude (passing ref_credits)
    enhanced_movies = await claude_service.enhance_similarity(ref_title, candidates, ref_credits)
    
    # 4. Final detail pass (Limit to 8 as per user request)
    final_output = []
    for m in enhanced_movies[:8]:
        tmdb_id = m.get("tmdb_id")
        tmdb_data = await tmdb_service.get_movie_details(int(tmdb_id)) if tmdb_id else None
        
        poster_path = tmdb_data.get("poster_path") if tmdb_data else m.get("poster_path")
        full_poster_url = f"https://image.tmdb.org/t/p/w500{poster_path}" if poster_path else None
        
        final_output.append({
            "tmdb_id": tmdb_id,
            "title": m.get("title"),
            "reason": m.get("reason"),
            "poster_url": full_poster_url,
            "vote_average": tmdb_data.get("vote_average") if tmdb_data else m.get("vote_average", 0),
            "release_date": tmdb_data.get("release_date") if tmdb_data else m.get("release_date"),
            "overview": tmdb_data.get("overview") if tmdb_data else m.get("overview"),
            "genres": tmdb_data.get("genres") if tmdb_data else []
        })
        
    return {"reference_movie": ref_title, "recommendations": final_output}
