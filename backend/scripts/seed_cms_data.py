# backend/scripts/seed_cms_data.py
import asyncio
from datetime import datetime, timedelta
from sqlalchemy import text
from app.database import async_session_maker
from app.models.admin_content import AdminContentBlock, AdSlot

async def seed_cms():
    async with async_session_maker() as session:
        print("🌱 Seeding CMS data...")
        
        # 1. Hero Slider
        hero_slider = AdminContentBlock(
            section_slug="hero_slider",
            content_type="slider",
            title="Bienvenida a Ozmar Sport",
            config_json={
                "items": [
                    {
                        "id": 1,
                        "title": "Predicciones IA en Tiempo Real",
                        "excerpt": "Descubre señales de valor detectadas por Dixon-Coles v2.4.",
                        "image_url": "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=2070",
                        "cta_text": "VER PICKS HOY",
                        "cta_link": "/predicciones",
                        "badge": "NUEVO"
                    },
                    {
                        "id": 2,
                        "title": "Quinielas Elite",
                        "excerpt": "Compite con los mejores analistas y gana premios mensuales.",
                        "image_url": "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=2073",
                        "cta_text": "PARTICIPAR",
                        "cta_link": "/quinielas",
                        "badge": "PRO"
                    }
                ],
                "autoplay": True
            },
            is_active=True,
            order_index=1,
            target_audience="all"
        )
        
        # 2. Servicios Showcase
        services = AdminContentBlock(
            section_slug="services_section",
            content_type="services_section",
            title="Nuestros Servicios",
            config_json={
                "services": [
                    {
                        "id": "radar",
                        "title": "Radar de Value Bets",
                        "description": "Detección automática de cuotas mal puestas por la casa.",
                        "icon": "Zap",
                        "features": ["Alertas Telegram", "Métricas EV+", "Kelly Criterion"],
                        "dashboard_path": "/dashboard/value-bets",
                        "is_premium": True
                    },
                    {
                        "id": "dixon",
                        "title": "Calculadora Dixon-Coles",
                        "description": "Simulador de probabilidades basado en xG histórico.",
                        "icon": "BarChart3",
                        "features": ["Matriz de Score", "Simulación Monte Carlo"],
                        "dashboard_path": "/dashboard/insights",
                        "is_premium": True
                    },
                    {
                        "id": "quinielas",
                        "title": "Quinielas Sociales",
                        "description": "Crea ligas privadas con tus amigos y compite.",
                        "icon": "Trophy",
                        "features": ["Ranking Global", "Premios Reales"],
                        "dashboard_path": "/dashboard/quinielas",
                        "is_premium": False
                    }
                ]
            },
            is_active=True,
            order_index=2,
            target_audience="all"
        )
        
        # 3. Ad Slot inicial
        top_ad = AdSlot(
            slot_name="landing_top",
            ad_type="image",
            content_url="https://images.unsplash.com/photo-1624526267942-ab0ff8a3e972?q=80&w=2070",
            click_url="/register",
            config_json={"rotation_weight": 1.0},
            is_active=True
        )
        
        session.add(hero_slider)
        session.add(services)
        session.add(top_ad)
        
        await session.commit()
        print("✅ CMS data seeded successfully.")

if __name__ == "__main__":
    asyncio.run(seed_cms())
