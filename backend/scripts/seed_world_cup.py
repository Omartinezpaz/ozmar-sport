# backend/scripts/seed_world_cup.py
import asyncio
import random
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import async_session_maker
from app.models.user import User
from app.models.match import Match
from app.models.world_cup import WorldCupPool, WorldCupPoolMember, WorldCupPrediction
from app.services.world_cup_scoring import calculate_prediction_points

async def seed():
    async with async_session_maker() as db:
        # 1. Obtener usuarios y partidos
        from sqlalchemy import select
        users = (await db.execute(select(User).limit(15))).scalars().all()
        matches = (await db.execute(select(Match).limit(10))).scalars().all()
        
        if len(users) < 5 or len(matches) < 3:
            print("No hay suficientes usuarios o partidos para el seed.")
            return

        # 2. Crear un Pool de Prueba
        stmt_pool = select(WorldCupPool).where(WorldCupPool.invite_code == "ZEN-2026")
        res_pool = await db.execute(stmt_pool)
        pool = res_pool.scalar_one_or_none()

        if not pool:
            pool = WorldCupPool(
                name="LIGA DE CAMPEONES ZEN",
                description="Pool de prueba para validación de rankings en tiempo real.",
                owner_id=users[0].id,
                invite_code="ZEN-2026"
            )
            db.add(pool)
            await db.flush()
            print(f"SEED: Creando Pool: {pool.name} ({pool.invite_code})")
        else:
            print(f"SEED: Usando Pool existente: {pool.name}")
        
        for user in users[:12]:
            # Unir al pool (si no es miembro)
            stmt_mem = select(WorldCupPoolMember).where(WorldCupPoolMember.pool_id == pool.id, WorldCupPoolMember.user_id == user.id)
            res_mem = await db.execute(stmt_mem)
            member = res_mem.scalar_one_or_none()

            if not member:
                member = WorldCupPoolMember(pool_id=pool.id, user_id=user.id)
                db.add(member)
                await db.flush()

            # Limpiar predicciones viejas para evitar conflictos de Unique Index
            from sqlalchemy import delete
            await db.execute(delete(WorldCupPrediction).where(WorldCupPrediction.user_id == user.id))
            
            # Crear predicciones para los partidos
            user_points = 0
            for match in matches:
                # Marcadores aleatorios
                p_home = random.randint(0, 4)
                p_away = random.randint(0, 4)
                
                # Simular que el partido terminó (usamos el marcador real del match si existe)
                actual_home = match.score_home if match.score_home is not None else random.randint(0, 4)
                actual_away = match.score_away if match.score_away is not None else random.randint(0, 4)
                
                points = calculate_prediction_points(actual_home, actual_away, p_home, p_away)
                user_points += points
                
                pred = WorldCupPrediction(
                    user_id=user.id,
                    match_id=match.id,
                    home_score=p_home,
                    away_score=p_away,
                    points=points,
                    is_settled=True
                )
                db.add(pred)
            
            # Simular tiebreaker_error (aleatorio para testing)
            member.total_points = user_points
            member.tiebreaker_error = round(random.uniform(0.5, 4.5), 2)
            print(f"   - Usuario {user.username}: {user_points} pts (Error: {member.tiebreaker_error})")

        await db.commit()
        print("SEED completado exitosamente.")

if __name__ == "__main__":
    asyncio.run(seed())
