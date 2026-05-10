import asyncio
import json
from app.ml.narrative_generator import get_narrative_generator
from app.ml.hybrid_engine import get_ensemble_prediction
from app.database import async_session_maker
from sqlalchemy import select
from app.models.match import Match
from sqlalchemy.orm import joinedload

async def test_narrative():
    match_id = 2
    print(f"Testing narrative for match {match_id}...")
    
    async with async_session_maker() as db:
        # 1. Get prediction
        pred = await get_ensemble_prediction(db, match_id=match_id, user_tier='elite')
        print(f"Prediction: {pred.outcome} (Confidence: {pred.confidence})")
        
        # 2. Mock context
    context = {
        "match_info": {
            "home_team": "Real Madrid",
            "away_team": "Barcelona",
            "league": "La Liga",
            "date": "2024-04-24",
            "is_derby": True
        },
        "key_injuries": "Vinicius Jr (Doubtful)"
    }
    
    # 3. Generate narrative
    gen = get_narrative_generator()
    narrative = await gen.generate_narrative(pred, context)
    
    print("\nAI Narrative Result:")
    print(json.dumps(narrative, indent=2))

if __name__ == "__main__":
    asyncio.run(test_narrative())
