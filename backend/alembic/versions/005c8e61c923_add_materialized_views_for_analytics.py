"""add_materialized_views_for_analytics

Revision ID: 005c8e61c923
Revises: cbce1c24c6e9
Create Date: 2026-05-04 22:38:23.415314

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.engine.reflection import Inspector


# revision identifiers, used by Alembic.
revision: str = '005c8e61c923'
down_revision: Union[str, None] = 'cbce1c24c6e9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def get_inspector():
    conn = op.get_bind()
    return Inspector.from_engine(conn)

def safe_add_column(table_name, column):
    inspector = get_inspector()
    columns = [c['name'] for c in inspector.get_columns(table_name)]
    if column.name not in columns:
        op.add_column(table_name, column)

def upgrade() -> None:
    # 0. Add missing columns to predictions (Fix for broken migration chain)
    safe_add_column('predictions', sa.Column('pick', sa.String(length=50), nullable=True))
    safe_add_column('predictions', sa.Column('odds_taken', sa.Float(), nullable=True))
    safe_add_column('predictions', sa.Column('ev_value', sa.Float(), nullable=True))
    safe_add_column('predictions', sa.Column('stake_recommendation', sa.Float(), nullable=True))
    safe_add_column('predictions', sa.Column('was_correct', sa.Boolean(), nullable=True))
    safe_add_column('predictions', sa.Column('brier_score', sa.Float(), nullable=True))
    safe_add_column('predictions', sa.Column('is_value_bet', sa.Boolean(), server_default='false', nullable=False))

    # 1. mv_team_radar
    op.execute("DROP MATERIALIZED VIEW IF EXISTS mv_team_radar CASCADE;")
    op.execute("""
        CREATE MATERIALIZED VIEW mv_team_radar AS
        WITH team_metrics AS (
            SELECT 
                team_id,
                m.competition_id,
                AVG(expected_goals) as avg_xg,
                AVG(possession_percent) as avg_possession,
                AVG(shots_total) as avg_shots,
                AVG(shots_on_goal) as avg_shots_on_goal,
                COUNT(*) as matches_played
            FROM match_statistics ms
            JOIN matches m ON ms.match_id = m.id
            GROUP BY team_id, m.competition_id
        )
        SELECT 
            *,
            PERCENT_RANK() OVER (PARTITION BY competition_id ORDER BY avg_xg) as xg_percentile,
            PERCENT_RANK() OVER (PARTITION BY competition_id ORDER BY avg_possession) as possession_percentile,
            PERCENT_RANK() OVER (PARTITION BY competition_id ORDER BY avg_shots) as shots_percentile
        FROM team_metrics;
    """)
    op.execute("DROP INDEX IF EXISTS idx_mv_team_radar_pk;")
    op.execute("CREATE UNIQUE INDEX idx_mv_team_radar_pk ON mv_team_radar(team_id, competition_id);")

    # 2. mv_top_scorers
    op.execute("DROP MATERIALIZED VIEW IF EXISTS mv_top_scorers CASCADE;")
    op.execute("""
        CREATE MATERIALIZED VIEW mv_top_scorers AS
        SELECT 
            p.id as player_id,
            p.name as player_name,
            t.name as team_name,
            ts.competition_id,
            ts.goals,
            ts.assists,
            ts.played as matches_played,
            CAST(ts.goals AS FLOAT) / NULLIF(ts.played, 0) as goals_per_match
        FROM players p
        JOIN teams t ON p.current_team_id = t.id
        JOIN top_scorers ts ON ts.player_id = p.id;
    """)
    op.execute("DROP INDEX IF EXISTS idx_mv_top_scorers_pk;")
    op.execute("CREATE UNIQUE INDEX idx_mv_top_scorers_pk ON mv_top_scorers(player_id, competition_id);")

    # 3. mv_prediction_audit
    op.execute("DROP MATERIALIZED VIEW IF EXISTS mv_prediction_audit CASCADE;")
    op.execute("""
        CREATE MATERIALIZED VIEW mv_prediction_audit AS
        SELECT 
            DATE_TRUNC('month', m.scheduled_at) as month,
            COUNT(*) as total_predictions,
            AVG(CASE WHEN p.was_correct THEN 1.0 ELSE 0.0 END) as accuracy,
            AVG(p.brier_score) as avg_brier_score,
            SUM(p.ev_value * p.stake_recommendation) as total_expected_value,
            SUM(CASE WHEN p.was_correct THEN (p.odds_taken - 1) * p.stake_recommendation ELSE -p.stake_recommendation END) as actual_profit
        FROM predictions p
        JOIN matches m ON p.match_id = m.id
        WHERE m.status IN ('finished', 'ft', 'fsh', 'ended')
        GROUP BY 1;
    """)
    op.execute("DROP INDEX IF EXISTS idx_mv_prediction_audit_pk;")
    op.execute("CREATE UNIQUE INDEX idx_mv_prediction_audit_pk ON mv_prediction_audit(month);")


def downgrade() -> None:
    op.execute("DROP MATERIALIZED VIEW IF EXISTS mv_prediction_audit;")
    op.execute("DROP MATERIALIZED VIEW IF EXISTS mv_top_scorers;")
    op.execute("DROP MATERIALIZED VIEW IF EXISTS mv_team_radar;")

