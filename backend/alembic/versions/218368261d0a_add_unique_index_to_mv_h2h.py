"""add_unique_index_to_mv_h2h

Revision ID: 218368261d0a
Revises: e875f7fd4d0f
Create Date: 2026-05-04 12:07:00.662981

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '218368261d0a'
down_revision: Union[str, None] = 'e875f7fd4d0f'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Dropear el índice anterior si existe
    op.execute("DROP INDEX IF EXISTS idx_mv_h2h_teams")
    # Crear índice ÚNICO para permitir REFRESH CONCURRENTLY
    op.execute("CREATE UNIQUE INDEX idx_mv_h2h_teams_unique ON mv_team_h2h_detailed(team_a_id, team_b_id)")


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS idx_mv_h2h_teams_unique")
    op.execute("CREATE INDEX idx_mv_h2h_teams ON mv_team_h2h_detailed(team_a_id, team_b_id)")
