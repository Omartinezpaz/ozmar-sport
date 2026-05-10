"""refactor_world_cup_pools

Revision ID: 5b756e872600
Revises: 3f618ef19738
Create Date: 2026-04-26 13:10:09.271304

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '5b756e872600'
down_revision: Union[str, None] = '3f618ef19738'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Crear tabla world_cup_pools
    op.create_table('world_cup_pools',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('pool_name', sa.String(length=100), nullable=False),
    sa.Column('match_id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('predicted_home_score', sa.Integer(), nullable=False),
    sa.Column('predicted_away_score', sa.Integer(), nullable=False),
    sa.Column('points_earned', sa.Integer(), nullable=False, server_default='0'),
    sa.Column('settled_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.ForeignKeyConstraint(['match_id'], ['matches.id'], name=op.f('fk_world_cup_pools_match_id_matches'), ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], name=op.f('fk_world_cup_pools_user_id_users'), ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_world_cup_pools'))
    )
    op.create_index('idx_wc_leaderboard', 'world_cup_pools', ['pool_name', 'points_earned', 'settled_at'], unique=False)
    op.create_index('idx_wc_user_match_unique', 'world_cup_pools', ['user_id', 'match_id'], unique=True)
    op.create_index(op.f('ix_world_cup_pools_id'), 'world_cup_pools', ['id'], unique=False)
    op.create_index(op.f('ix_world_cup_pools_match_id'), 'world_cup_pools', ['match_id'], unique=False)
    op.create_index(op.f('ix_world_cup_pools_points_earned'), 'world_cup_pools', ['points_earned'], unique=False)
    op.create_index(op.f('ix_world_cup_pools_pool_name'), 'world_cup_pools', ['pool_name'], unique=False)
    op.create_index(op.f('ix_world_cup_pools_settled_at'), 'world_cup_pools', ['settled_at'], unique=False)
    op.create_index(op.f('ix_world_cup_pools_user_id'), 'world_cup_pools', ['user_id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_world_cup_pools_user_id'), table_name='world_cup_pools')
    op.drop_index(op.f('ix_world_cup_pools_settled_at'), table_name='world_cup_pools')
    op.drop_index(op.f('ix_world_cup_pools_pool_name'), table_name='world_cup_pools')
    op.drop_index(op.f('ix_world_cup_pools_points_earned'), table_name='world_cup_pools')
    op.drop_index(op.f('ix_world_cup_pools_match_id'), table_name='world_cup_pools')
    op.drop_index(op.f('ix_world_cup_pools_id'), table_name='world_cup_pools')
    op.drop_index('idx_wc_user_match_unique', table_name='world_cup_pools')
    op.drop_index('idx_wc_leaderboard', table_name='world_cup_pools')
    op.drop_table('world_cup_pools')
