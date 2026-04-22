import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from backend.db.mongo import connect_to_mongo, close_mongo_connection
from backend.routes import recommend, movies, favourites, reviews

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_to_mongo()
    yield
    # Shutdown
    await close_mongo_connection()

app = FastAPI(title="MoodFlick API", lifespan=lifespan)

# Enable CORS for frontend (React dev server typically on 5173, but PRD said 5500)
# We'll allow all for development ease
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(recommend.router, prefix="/api", tags=["recommendations"])
app.include_router(movies.router, prefix="/api", tags=["movies"])
app.include_router(favourites.router, prefix="/api", tags=["favourites"])
app.include_router(reviews.router, prefix="/api", tags=["reviews"])

@app.get("/")
async def root():
    return {"message": "Welcome to MoodFlick API"}

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
