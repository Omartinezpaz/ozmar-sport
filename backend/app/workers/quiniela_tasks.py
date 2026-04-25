import logging
import hashlib
import json
import asyncio
from datetime import datetime, timezone
from celery import shared_task
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from app.database import async_session_maker
from app.models.quiniela import Quiniela, QuinielaEntry, QuinielaMatch

logger = logging.getLogger(__name__)

@shared_task(name="app.workers.quiniela_tasks.validate_and_save_entry_task")
def validate_and_save_entry_task(user_id: int, quiniela_id: int, picks: dict, ip_address: str, user_agent: str):
    """
    Tarea Celery para validar y guardar de forma segura una participación en la quiniela.
    Incluye generación de hash anti-cheat.
    """
    logger.info(f"💾 Procesando entrada de quiniela {quiniela_id} para usuario {user_id}")
    
    async def _run():
        async with async_session_maker() as db:
            # Anti-cheat: generar hash único del submission
            # El hash combina usuario, quiniela, picks ordenados e IP para trazabilidad
            submission_data = f"{user_id}:{quiniela_id}:{json.dumps(picks, sort_keys=True)}:{ip_address}"
            submission_hash = hashlib.sha256(submission_data.encode()).hexdigest()
            
            entry = QuinielaEntry(
                user_id=user_id,
                quiniela_id=quiniela_id,
                picks_json=picks,
                submission_hash=submission_hash,
                ip_address=ip_address,
                user_agent=user_agent[:499] if user_agent else None,
                points=0
            )
            db.add(entry)
            await db.commit()
            return entry.id

    try:
        entry_id = asyncio.run(_run())
        logger.info(f"✅ Entrada {entry_id} guardada exitosamente.")
        return entry_id
    except Exception as e:
        logger.error(f"❌ Error guardando entrada de quiniela: {e}")
        return None

@shared_task(name="app.workers.quiniela_tasks.settle_quinielas_task")
def settle_quinielas_task():
    """
    Tarea periódica para liquidar puntos de quinielas cuyos partidos han terminado.
    """
    logger.info("🎯 Iniciando liquidación de quinielas...")
    
    async def _run():
        async with async_session_maker() as db:
            # 1. Buscar quinielas abiertas o en vivo que ya pasaron su end_date
            # O simplemente quinielas con estatus 'open' o 'live'
            stmt = select(Quiniela).options(
                selectinload(Quiniela.matches).selectinload(QuinielaMatch.match),
                selectinload(Quiniela.entries)
            ).where(Quiniela.status.in_(["open", "live"]))
            
            res = await db.execute(stmt)
            quinielas = res.scalars().all()
            
            settled_count = 0
            for q in quinielas:
                # Verificar si todos los partidos han terminado
                all_finished = all(m.match.status in ["finished", "FT", "AET", "PEN"] for m in q.matches)
                
                if not all_finished:
                    # Si no todos han terminado pero ya empezó, cambiar a 'live'
                    if q.status == "open":
                        now = datetime.now(timezone.utc)
                        if q.start_date and now > q.start_date:
                            q.status = "live"
                    continue

                # Proceder a liquidar
                logger.info(f"⚖️ Liquidando quiniela: {q.name}")
                scoring = q.scoring_rules or {"win": 3, "draw": 1, "exact": 5}
                
                for entry in q.entries:
                    total_points = 0
                    picks = entry.picks_json # {match_id: pick}
                    
                    for q_match in q.matches:
                        match = q_match.match
                        user_pick = picks.get(str(match.id)) or picks.get(match.id)
                        
                        if user_pick == match.result:
                            total_points += scoring.get("win", 3)
                            # Podríamos añadir lógica de marcador exacto aquí si picks_json guardara marcadores
                    
                    entry.points = total_points
                
                # Actualizar estatus
                q.status = "settled"
                settled_count += 1
                
                # Recalcular Ranks
                # Ordenar entries por puntos desc
                sorted_entries = sorted(q.entries, key=lambda x: x.points, reverse=True)
                for idx, entry in enumerate(sorted_entries):
                    entry.rank = idx + 1


            await db.commit()
            
            # 4. Notificar a los usuarios (fuera de la transacción principal para evitar bloqueos)
            from app.services.notification_service import NotificationService
            for q in quinielas:
                if q.status == "settled":
                    for entry in q.entries:
                        try:
                            await NotificationService.notify_quiniela_settled(
                                user_id=entry.user_id,
                                quiniela_name=q.name,
                                points=entry.points,
                                rank=entry.rank or 0
                            )
                        except Exception as e:
                            logger.error(f"Error notificando a usuario {entry.user_id}: {e}")
            
            return settled_count

    try:
        count = asyncio.run(_run())
        logger.info(f"✅ {count} quinielas liquidadas.")
        return count
    except Exception as e:
        logger.error(f"❌ Error liquidando quinielas: {e}")
        return 0
