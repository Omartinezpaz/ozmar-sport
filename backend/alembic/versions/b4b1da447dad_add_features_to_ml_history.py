"""add_features_to_ml_history

Revision ID: b4b1da447dad
Revises: 1e5b26e348fa
Create Date: 2026-05-01 20:05:59.487243

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b4b1da447dad'
down_revision: Union[str, None] = '1e5b26e348fa'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # ─── ml_match_history ───────────────────────────────────────────────────
    op.add_column('ml_match_history', sa.Column('home_avg_gf', sa.Numeric(precision=4, scale=2), nullable=True))
    op.add_column('ml_match_history', sa.Column('away_avg_gf', sa.Numeric(precision=4, scale=2), nullable=True))
    op.add_column('ml_match_history', sa.Column('home_avg_ga', sa.Numeric(precision=4, scale=2), nullable=True))
    op.add_column('ml_match_history', sa.Column('away_avg_ga', sa.Numeric(precision=4, scale=2), nullable=True))
    op.add_column('ml_match_history', sa.Column('home_form', sa.String(length=10), nullable=True))
    op.add_column('ml_match_history', sa.Column('away_form', sa.String(length=10), nullable=True))
    op.add_column('ml_match_history', sa.Column('home_injuries', sa.Integer(), nullable=True))
    op.add_column('ml_match_history', sa.Column('away_injuries', sa.Integer(), nullable=True))
    op.add_column('ml_match_history', sa.Column('days_rest_home', sa.Integer(), nullable=True))
    op.add_column('ml_match_history', sa.Column('days_rest_away', sa.Integer(), nullable=True))


def downgrade() -> None:
    op.drop_column('ml_match_history', 'days_rest_away')
    op.drop_column('ml_match_history', 'days_rest_home')
    op.drop_column('ml_match_history', 'away_injuries')
    op.drop_column('ml_match_history', 'home_injuries')
    op.drop_column('ml_match_history', 'away_form')
    op.drop_column('ml_match_history', 'home_form')
    op.drop_column('ml_match_history', 'away_avg_ga')
    op.drop_column('ml_match_history', 'home_avg_ga')
    op.drop_column('ml_match_history', 'away_avg_gf')
    op.drop_column('ml_match_history', 'home_avg_gf')
