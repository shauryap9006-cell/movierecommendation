from fastapi import APIRouter, Header, HTTPException
from backend.db.mongo import get_database
from backend.models.schemas import Review
from typing import Optional, List
from datetime import datetime

router = APIRouter()

@router.post("/reviews")
async def submit_review(
    review: Review,
    x_session_id: Optional[str] = Header(None)
):
    if not x_session_id:
        raise HTTPException(status_code=400, detail="X-Session-ID header required")
    
    db = get_database()
    
    review_data = review.dict()
    review_data["session_id"] = x_session_id
    review_data["created_at"] = datetime.now()
    
    # Check if user already reviewed this movie
    existing = await db.reviews.find_one({
        "session_id": x_session_id,
        "tmdb_id": review.tmdb_id
    })
    
    if existing:
        # Update existing review
        await db.reviews.update_one(
            {"_id": existing["_id"]},
            {"$set": {"rating": review.rating, "review_text": review.review_text, "created_at": datetime.now()}}
        )
        return {"message": "Review updated"}
    
    await db.reviews.insert_one(review_data)
    return {"message": "Review submitted"}

@router.get("/reviews/{tmdb_id}")
async def get_reviews(tmdb_id: int):
    db = get_database()
    cursor = db.reviews.find({"tmdb_id": tmdb_id}).sort("created_at", -1)
    reviews = await cursor.to_list(length=50)
    
    # Calculate average rating
    if not reviews:
        return {"average_rating": 0, "total_reviews": 0, "reviews": []}
    
    total_rating = sum(r["rating"] for r in reviews)
    avg_rating = round(total_rating / len(reviews), 1)
    
    # Clean up _id
    for r in reviews:
        r["_id"] = str(r["_id"])
        
    return {
        "average_rating": avg_rating,
        "total_reviews": len(reviews),
        "reviews": reviews
    }
