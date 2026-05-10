"""
Router principal de la API v1. Incluye todos los módulos de rutas.
"""
from fastapi import APIRouter
from app.api.v1 import (
    auth, 
    matches, 
    competitions, 
    predictions, 
    teams,
    users,
    payments,
    webhooks,
    stats,
    standings,
    billing,
    analytics,
    blog,
    endpoints as endpoints_m
)
from app.api.v1.endpoints import quiniela, admin, leaderboard, reasoning, betting, notifications, admin_notifications, value_bets, bankroll, profile, admin_audit, world_cup_pools, world_cup
from app.api.v1.admin import content as admin_content
from app.api.v1 import content as public_content
from app.api.v1 import seo

router = APIRouter(prefix="/v1")

# Registrar routers de módulos
router.include_router(auth.router, prefix="/auth", tags=["auth"])
router.include_router(matches.router, prefix="/matches", tags=["matches"])
router.include_router(competitions.router, prefix="/competitions", tags=["competitions"])
router.include_router(predictions.router, prefix="/predictions", tags=["predictions"])
router.include_router(teams.router, prefix="/teams", tags=["teams"])
router.include_router(users.router, prefix="/users", tags=["users"])
router.include_router(users.router, prefix="/user", tags=["users"], include_in_schema=False)
router.include_router(payments.router, prefix="/payments", tags=["payments"])
router.include_router(webhooks.router, prefix="/webhooks", tags=["webhooks"])
router.include_router(stats.router, prefix="/stats", tags=["stats"])
router.include_router(standings.router, prefix="/standings", tags=["standings"])
router.include_router(billing.router, tags=["billing"])
router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])
router.include_router(blog.router)
router.include_router(quiniela.router, tags=["quinielas"])
router.include_router(betting.router, tags=["betting"])
router.include_router(admin.router, tags=["admin"])
from app.api.v1.admin import financial as admin_financial
router.include_router(admin_financial.router, prefix="/admin/financial", tags=["admin"])
router.include_router(leaderboard.router, tags=["leaderboard"])
router.include_router(reasoning.router, prefix="/ai", tags=["ai_reasoning"])
router.include_router(notifications.router, prefix="/notifications", tags=["notifications"])
router.include_router(admin_notifications.router, prefix="/admin/notifications", tags=["admin"])
router.include_router(value_bets.router, prefix="/value-bets", tags=["value_bets"])
router.include_router(bankroll.router, prefix="/bankroll", tags=["bankroll"])
router.include_router(profile.router, prefix="/users/me", tags=["profile"])
router.include_router(admin_content.router, tags=["admin"])
router.include_router(public_content.router)
router.include_router(admin_audit.router, prefix="/admin/audit", tags=["admin"])
router.include_router(world_cup_pools.router)
router.include_router(world_cup.router)
router.include_router(seo.router, prefix="/seo")
