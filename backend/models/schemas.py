from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class Favourite(BaseModel):
    session_id: Optional[str] = None
    tmdb_id: int
    title: str
    poster_path: Optional[str] = None
    poster_url: Optional[str] = None
    saved_at: datetime = Field(default_factory=datetime.now)

class Review(BaseModel):
    tmdb_id: int
    session_id: str
    rating: int = Field(ge=1, le=5)
    review_text: str
    created_at: datetime = Field(default_factory=datetime.now)

class MovieCache(BaseModel):
    tmdb_id: int
    title: str
    genres: List[str]
    overview: str
    poster_path: Optional[str] = None
    vote_average: float
    release_date: Optional[str] = None
    mood_tags: List[str] = []
    cached_at: datetime = Field(default_factory=datetime.now)

class RecommendResponse(BaseModel):
    tmdb_id: int
    title: str
    reason: str
    poster_path: Optional[str] = None
    poster_url: Optional[str] = None
    vote_average: float
    release_date: Optional[str] = None
    genres: List[str]
