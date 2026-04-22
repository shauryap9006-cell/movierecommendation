import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/moodflick")
DATABASE_NAME = "moodflick"

class MongoDB:
    client: AsyncIOMotorClient = None
    db = None

db_client = MongoDB()

async def connect_to_mongo():
    try:
        db_client.client = AsyncIOMotorClient(MONGO_URI, serverSelectionTimeoutMS=2000)
        db_client.db = db_client.client[DATABASE_NAME]
        # We don't await a ping here to avoid blocking startup if it's down,
        # but the timeout will ensure operations fail quickly later.
        print(f"MongoDB client initialized for {MONGO_URI}")
    except Exception as e:
        print(f"Failed to initialize MongoDB client: {e}")
        db_client.client = None
        db_client.db = None

async def close_mongo_connection():
    db_client.client.close()
    print("Closed MongoDB connection")

def get_database():
    return db_client.db
