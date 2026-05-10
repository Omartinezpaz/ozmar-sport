"""add_ml_infrastructure_tables

Revision ID: 1e5b26e348fa
Revises: 465751ee9a4b
Create Date: 2026-05-01 20:03:43.355572

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '1e5b26e348fa'
down_revision: Union[str, None] = '465751ee9a4b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # ─── ml_match_history ───────────────────────────────────────────────────
    op.create_table(
        'ml_match_history',
        sa.Column('match_id', sa.Integer(), primary_key=True),
        sa.Column('home_team_id', sa.Integer(), nullable=False),
        sa.Column('away_team_id', sa.Integer(), nullable=False),
        sa.Column('match_date', sa.DateTime(timezone=True), nullable=False),
        sa.Column('home_score', sa.Integer(), nullable=True),
        sa.Column('away_score', sa.Integer(), nullable=True),
        sa.Column('home_xg', sa.Numeric(precision=5, scale=2), nullable=True),
        sa.Column('away_xg', sa.Numeric(precision=5, scale=2), nullable=True),
        sa.Column('weather_condition', sa.String(length=50), nullable=True),
        sa.Column('is_derby', sa.Boolean(), server_default=sa.text('false')),
        sa.Column('home_odds', sa.Numeric(precision=6, scale=3), nullable=True),
        sa.Column('away_odds', sa.Numeric(precision=6, scale=3), nullable=True),
        sa.Column('draw_odds', sa.Numeric(precision=6, scale=3), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now())
    )
    op.create_index('idx_ml_history_date', 'ml_match_history', ['match_date'])

    # ─── ml_training_features ───────────────────────────────────────────────
    op.create_table(
        'ml_training_features',
        sa.Column('feature_id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('match_id', sa.Integer(), sa.ForeignKey('ml_match_history.match_id'), nullable=True),
        sa.Column('poisson_home_win', sa.Numeric(precision=5, scale=4), nullable=True),
        sa.Column('poisson_draw', sa.Numeric(precision=5, scale=4), nullable=True),
        sa.Column('poisson_away_win', sa.Numeric(precision=5, scale=4), nullable=True),
        sa.Column('momentum_home_last5', sa.Numeric(precision=4, scale=3), nullable=True),
        sa.Column('momentum_away_last5', sa.Numeric(precision=4, scale=3), nullable=True),
        sa.Column('h2h_advantage', sa.Numeric(precision=4, scale=3), nullable=True),
        sa.Column('injury_impact_home', sa.Numeric(precision=3, scale=2), nullable=True),
        sa.Column('injury_impact_away', sa.Numeric(precision=3, scale=2), nullable=True),
        sa.Column('weather_rain_factor', sa.Numeric(precision=3, scale=2), nullable=True),
        sa.Column('days_rest_home', sa.Integer(), nullable=True),
        sa.Column('days_rest_away', sa.Integer(), nullable=True),
        sa.Column('target_outcome', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now())
    )
    op.create_index('idx_ml_features_match', 'ml_training_features', ['match_id'])

    # ─── ml_model_versions ──────────────────────────────────────────────────
    op.create_table(
        'ml_model_versions',
        sa.Column('version_id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('model_name', sa.String(length=100), nullable=False),
        sa.Column('version_tag', sa.String(length=50), nullable=False),
        sa.Column('metrics_json', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('feature_importance', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('model_path', sa.String(length=255), nullable=True),
        sa.Column('is_production', sa.Boolean(), server_default=sa.text('false')),
        sa.Column('trained_at', sa.DateTime(timezone=True), server_default=sa.func.now())
    )


def downgrade() -> None:
    op.drop_table('ml_model_versions')
    op.drop_index('idx_ml_features_match', table_name='ml_training_features')
    op.drop_table('ml_training_features')
    op.drop_index('idx_ml_history_date', table_name='ml_match_history')
    op.drop_table('ml_match_history')
