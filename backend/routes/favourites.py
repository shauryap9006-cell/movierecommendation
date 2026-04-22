from fastapi import APIRouter, Header, HTTPException, Body
from backend.db.mongo import get_database
from backend.models.schemas import Favourite
from typing import Optional, List
from datetime import datetime

router = APIRouter()

@router.post("/favourites")
async def add_favourite(
    favourite: Favourite,
    x_session_id: Optional[str] = Header(None)
):
    if not x_session_id:
        raise HTTPException(status_code=400, detail="X-Session-ID header required")
    
    db = get_database()
    # Check if already in favourites
    existing = await db.favourites.find_one({
        "session_id": x_session_id,
        "tmdb_id": favourite.tmdb_id
    })
    
    if existing:
        return {"message": "Already in favourites"}
    
    favourite_data = favourite.dict()
    favourite_data["session_id"] = x_session_id
    favourite_data["saved_at"] = datetime.now()
    
    await db.favourites.insert_one(favourite_data)
    return {"message": "Added to favourites"}

@router.delete("/favourites/{tmdb_id}")
async def remove_favourite(
    tmdb_id: int,
    x_session_id: Optional[str] = Header(None)
):
    if not x_session_id:
        raise HTTPException(status_code=400, detail="X-Session-ID header required")
        
    db = get_database()
    result = await db.favourites.delete_one({
        "session_id": x_session_id,
        "tmdb_id": tmdb_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Favourite not found")
        
    return {"message": "Removed from favourites"}

@router.get("/favourites")
async def get_favourites(x_session_id: Optional[str] = Header(None)):
    if not x_session_id:
        raise HTTPException(status_code=400, detail="X-Session-ID header required")
        
    db = get_database()
    cursor = db.favourites.find({"session_id": x_session_id}).sort("saved_at", -1)
    favourites = await cursor.to_list(length=100)
    
    # Clean up _id for Pydantic/JSON
    for f in favourites:
        f["_id"] = str(f["_id"])
        if f.get("poster_path") and not f.get("poster_path").startswith("http"):
             f["poster_url"] = f"https://image.tmdb.org/t/p/w200{f['poster_path']}"
        else:
             f["poster_url"] = f.get("poster_path")
             
    return favourites
