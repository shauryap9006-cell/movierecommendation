import asyncio
from backend.services.ml_service import ml_service
import json

async def test():
    print("Testing ML Service for mood 'Happy'...")
    results = await ml_service.get_ml_recommendations("Happy")
    print(f"Got {len(results)} results")
    if results:
        print(f"First result title: {results[0].get('title')}")
        print(f"First result poster: {results[0].get('poster_path')}")
    
    print("\nTesting ML Service for mood 'Happy' again (Variety check)...")
    results2 = await ml_service.get_ml_recommendations("Happy")
    if results and results2:
        print(f"Results are different: {results[0].get('title') != results2[0].get('title')}")

if __name__ == "__main__":
    asyncio.run(test())
