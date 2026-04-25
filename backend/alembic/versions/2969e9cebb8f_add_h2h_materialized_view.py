"""Add H2H materialized view

Revision ID: 2969e9cebb8f
Revises: 890ea4099978
Create Date: 2026-04-22 11:15:23.932274

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '2969e9cebb8f'
down_revision: Union[str, None] = '890ea4099978'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Crear Materialized View para H2H
    op.execute("""
        CREATE MATERIALIZED VIEW mv_team_h2h_detailed AS
        SELECT 
            t1.id as team_a_id,
            t2.id as team_b_id,
            t1.name as team_a_name,
            t2.name as team_b_name,
            COUNT(*) FILTER (WHERE m.status = 'finished') as total_matches,
            
            -- Resultados agregados
            COUNT(*) FILTER (WHERE m.score_home > m.score_away AND m.home_team_id = t1.id) as team_a_wins_home,
            COUNT(*) FILTER (WHERE m.score_away > m.score_home AND m.away_team_id = t1.id) as team_a_wins_away,
            
            -- Métricas de goles
            AVG(m.score_home) FILTER (WHERE m.home_team_id = t1.id) as team_a_avg_goals_home,
            AVG(m.score_away) FILTER (WHERE m.away_team_id = t1.id) as team_a_avg_goals_away,
            
            -- Últimos enfrentamientos en JSON
            JSON_AGG(
                JSON_BUILD_OBJECT(
                    'date', m.scheduled_at,
                    'home_team', home.name,
                    'away_team', away.name,
                    'score', CONCAT(m.score_home, '-', m.score_away),
                    'winner', CASE 
                        WHEN m.score_home > m.score_away THEN home.name
                        WHEN m.score_away > m.score_home THEN away.name
                        ELSE 'draw'
                    END
                ) ORDER BY m.scheduled_at DESC
            ) FILTER (WHERE m.status = 'finished') as last_matches
            
        FROM teams t1
        CROSS JOIN teams t2
        JOIN matches m ON (m.home_team_id = t1.id AND m.away_team_id = t2.id) 
                       OR (m.home_team_id = t2.id AND m.away_team_id = t1.id)
        JOIN teams home ON m.home_team_id = home.id
        JOIN teams away ON m.away_team_id = away.id
        WHERE t1.id < t2.id
        GROUP BY t1.id, t2.id, t1.name, t2.name;
    """)
    
    # 2. Crear Índice para búsqueda rápida
    op.execute("""
        CREATE INDEX idx_mv_h2h_teams ON mv_team_h2h_detailed(team_a_id, team_b_id);
    """)

def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS idx_mv_h2h_teams;")
    op.execute("DROP MATERIALIZED VIEW IF EXISTS mv_team_h2h_detailed;")
