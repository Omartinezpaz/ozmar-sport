from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, and_
from app.database import get_db
from app.models.user import User
from app.models.leaderboard import UserBadge
from app.core.security import get_current_user
from pydantic import BaseModel
from typing import List, Optional, Literal
import json

router = APIRouter()

class LeaderboardEntry(BaseModel):
    rank: int
    user_id: int
    username: str
    country: str
    avatar_url: Optional[str]
    points: float
    roi: float
    accuracy: float
    streak: int
    badges: List[str]
    is_pro: bool
    is_me: bool = False

class LeaderboardResponse(BaseModel):
    period: str
    entries: List[LeaderboardEntry]
    last_updated: str

@router.get("/global", response_model=LeaderboardResponse)
async def get_global_leaderboard(
    period: Literal["week", "month", "all"] = "week",
    country: Optional[str] = None,
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    """
    Obtiene el ranking global.
    TODO: Implementar Materialized View y Redis Caching para escalabilidad.
    """
    # Query básica (en producción usaría una vista materializada)
    stmt = (
        select(User)
        .where(User.is_public == True)
        .order_by(desc(User.total_points))
        .limit(limit)
    )
    
    if country:
        stmt = stmt.where(User.country == country)
        
    result = await db.execute(stmt)
    users = result.scalars().all()
    
    entries = []
    for i, u in enumerate(users):
        entries.append(LeaderboardEntry(
            rank=i + 1,
            user_id=u.id,
            username=u.username,
            country=u.country or "Global",
            avatar_url=u.avatar_url,
            points=round(u.total_points, 1),
            roi=5.2, # Mock por ahora
            accuracy=68.5, # Mock por ahora
            streak=u.current_streak,
            badges=["streak_5w"] if u.current_streak >= 5 else [],
            is_pro=(u.role in ["pro", "elite"]),
            is_me=(current_user.id == u.id if current_user else False)
        ))
        
    return LeaderboardResponse(
        period=period,
        entries=entries,
        last_updated="Justo ahora"
    )

@router.get("/user/{user_id}")
async def get_user_profile(user_id: int, db: AsyncSession = Depends(get_db)):
    """Perfil público con estadísticas detalladas."""
    stmt = select(User).where(and_(User.id == user_id, User.is_public == True))
    res = await db.execute(stmt)
    user = res.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=404, detail="Perfil no encontrado o es privado")
        
    return {
        "id": user.id,
        "username": user.username,
        "bio": user.public_bio,
        "country": user.country,
        "stats": {
            "points": user.total_points,
            "streak": user.current_streak,
            "rank": 42, # Mock
        },
        "badges": ["streak_5w", "verified"] if user.is_verified else ["streak_5w"]
    }
