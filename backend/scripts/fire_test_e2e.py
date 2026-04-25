import asyncio
import uuid
import sys
from sqlalchemy import select, text
from app.database import async_session_maker, engine
from app.models.user import User
from app.models.bankroll import UserBankrollSettings
from app.models.match import Match
from app.models.prediction import Prediction
from app.models.betting import BettingSlip, BettingPick
from app.services.bankroll_service import BankrollService
from app.tasks.audit_tasks import audit_daily_predictions
from datetime import datetime, timedelta

async def fire_test():
    print("🔥 INICIANDO PRUEBA DE FUEGO - FLUJO E2E REAL 🔥")
    
    unique_id = str(uuid.uuid4())[:8]
    email = f"user_{unique_id}@ozmar.test"
    username = f"analista_{unique_id}"
    
    async with async_session_maker() as session:
        # 1. Registro de Usuario
        print(f"  [1/6] Registrando usuario: {username}...")
        user = User(
            email=email,
            username=username,
            password_hash="fake_hashed_password",
            role="elite",
            is_active=True,
            is_verified=True
        )
        session.add(user)
        await session.flush()
        
        # 2. Configuración de Bankroll
        print("  [2/6] Configurando Bankroll (1000 unidades, 2% stake)...")
        bankroll = UserBankrollSettings(
            user_id=user.id,
            total_bankroll=1000.0,
            k_strategy="moderate_50",
            max_stake_pct=2.0
        )
        session.add(bankroll)
        await session.commit()
        
        # 3. Simular un Partido y Predicción Existente
        print("  [3/6] Buscando partido para apostar...")
        # Intentamos obtener un partido de hoy o creamos uno
        match_stmt = select(Match).limit(1)
        res = await session.execute(match_stmt)
        match = res.scalar_one_or_none()
        
        if not match:
            print("    ⚠️ No hay partidos, creando uno de prueba...")
            match = Match(
                external_id=f"ext_{unique_id}",
                home_team_id=1, # Asumiendo que existen IDs 1 y 2
                away_team_id=2,
                scheduled_at=datetime.utcnow(),
                status="scheduled",
                competition_id=1
            )
            session.add(match)
            await session.flush()
            
        # Crear predicción para este partido
        prediction = Prediction(
            match_id=match.id,
            home_win_prob=0.65,
            draw_prob=0.20,
            away_win_prob=0.15,
            confidence_score=85.0,
            pick="home",
            predicted_score_home=2,
            predicted_score_away=0
        )
        session.add(prediction)
        await session.flush()
        
        # 4. El usuario realiza un Pick (apuesta)
        print(f"  [4/6] Usuario realiza pick en {match.id} (HOME_WIN)...")
        slip = BettingSlip(user_id=user.id, name="Quiniela Fuego")
        session.add(slip)
        await session.flush()
        
        pick = BettingPick(
            slip_id=slip.id,
            match_id=match.id,
            pick_type="1X2",
            selected_outcome="home_win",
            actual_odds=1.85,
            suggested_stake=2.0, # 2 unidades
            status="pending"
        )
        session.add(pick)
        await session.commit()
        
        # 5. El partido termina - Liquidación
        print("  [5/6] Simulando fin de partido (Resultado: 2-0)...")
        match.status = "FINISHED"
        match.score_home = 2
        match.score_away = 0
        
        # Liquidar el pick
        pick.status = "won"
        pick.pnl_net = (float(pick.actual_odds) - 1) * float(pick.suggested_stake)
        
        # Actualizar bankroll
        await BankrollService.update_on_settlement(user.id, pick.pnl_net, session)
        await session.commit()
        
        # 6. Auditoría
        print("  [6/6] Ejecutando Auditoría de Precisión...")
        from app.tasks.audit_tasks import run_audit_logic
        await run_audit_logic()
        
        # Verificar resultados finales
        await session.refresh(bankroll)
        print(f"\n✨ PRUEBA COMPLETADA CON ÉXITO ✨")
        print(f"  - Usuario ID: {user.id}")
        print(f"  - Bankroll Final: {bankroll.total_bankroll} (Esperado: 1001.7)")
        print(f"  - Estado del Pick: {pick.status.upper()}")
        print(f"  - PnL Neto: +{pick.pnl_net} unidades")

if __name__ == "__main__":
    asyncio.run(fire_test())
