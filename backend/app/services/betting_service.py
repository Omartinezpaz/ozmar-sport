import logging
from typing import List, Optional
from sqlalchemy import select, update, delete, func, text
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.betting import BettingSlip, BettingPick
from app.models.match import Match
from app.schemas.betting import BettingSlipCreate, BettingPickCreate, BettingPickUpdate
from datetime import datetime

logger = logging.getLogger(__name__)

class BettingService:
    async def create_slip(self, db: AsyncSession, user_id: int, slip_in: BettingSlipCreate) -> BettingSlip:
        """Crea un nuevo boleto de apuestas para un usuario."""
        slip = BettingSlip(
            user_id=user_id,
            **slip_in.model_dump()
        )
        db.add(slip)
        await db.commit()
        await db.refresh(slip)
        return slip

    async def get_user_slips(self, db: AsyncSession, user_id: int) -> List[BettingSlip]:
        """Obtiene todos los boletos de un usuario con sus picks."""
        stmt = (
            select(BettingSlip)
            .where(BettingSlip.user_id == user_id)
            .order_by(BettingSlip.created_at.desc())
        )
        result = await db.execute(stmt)
        return result.scalars().all()

    async def add_pick_to_slip(self, db: AsyncSession, user_id: int, pick_in: BettingPickCreate) -> BettingPick:
        """Añade una selección a un boleto, validando propiedad."""
        # Verificar que el slip pertenece al usuario
        stmt = select(BettingSlip).where(BettingSlip.id == pick_in.slip_id, BettingSlip.user_id == user_id)
        slip_check = await db.execute(stmt)
        if not slip_check.scalar_one_or_none():
            raise Exception("Betting slip not found or unauthorized")

        pick = BettingPick(**pick_in.model_dump())
        db.add(pick)
        await db.commit()
        await db.refresh(pick)
        return pick

    async def update_pick(self, db: AsyncSession, user_id: int, pick_id: int, pick_update: BettingPickUpdate) -> BettingPick:
        """Actualiza el estado o detalles de un pick."""
        # JOIN con slips para validar user_id
        stmt = (
            select(BettingPick)
            .join(BettingSlip)
            .where(BettingPick.id == pick_id, BettingSlip.user_id == user_id)
        )
        result = await db.execute(stmt)
        pick = result.scalar_one_or_none()
        if not pick:
            raise Exception("Pick not found or unauthorized")

        for key, value in pick_update.model_dump(exclude_unset=True).items():
            setattr(pick, key, value)
        
        await db.commit()
        await db.refresh(pick)
        return pick

    async def get_user_roi_stats(self, db: AsyncSession, user_id: int):
        """Calcula estadísticas de ROI para el usuario."""
        # Podríamos usar la vista materializada si ya existe, pero por ahora calculamos directo
        stmt = (
            select(
                func.count(BettingPick.id).label("total_picks"),
                func.count(text("CASE WHEN status = 'won' THEN 1 END")).label("won"),
                func.sum(text("CASE WHEN status = 'won' THEN (actual_odds - 1) * suggested_stake WHEN status = 'lost' THEN -suggested_stake ELSE 0 END")).label("total_pnl")
            )
            .join(BettingSlip)
            .where(BettingSlip.user_id == user_id, BettingPick.status.in_(['won', 'lost']))
        )
        result = await db.execute(stmt)
        row = result.fetchone()
        
        if not row or row.total_picks == 0:
            return {
                "user_id": user_id,
                "total_picks": 0,
                "won": 0,
                "accuracy": 0,
                "total_pnl": 0,
                "roi": 0
            }
            
        total_picks = row.total_picks
        won = row.won
        total_pnl = float(row.total_pnl or 0)
        
        # Calcular Accuracy y ROI
        accuracy = (won / total_picks * 100) if total_picks > 0 else 0
        
        # ROI = PnL / Total Stake
        stmt_stake = (
            select(func.sum(BettingPick.suggested_stake))
            .join(BettingSlip)
            .where(BettingSlip.user_id == user_id, BettingPick.status.in_(['won', 'lost']))
        )
        total_stake = (await db.execute(stmt_stake)).scalar() or 1.0
        roi = (total_pnl / float(total_stake) * 100)
        
        return {
            "user_id": user_id,
            "total_picks": total_picks,
            "won": won,
            "accuracy": round(accuracy, 1),
            "total_pnl": round(total_pnl, 2),
            "roi": round(roi, 1)
        }
