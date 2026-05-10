"""add_goal_alerts_to_notification_prefs

Revision ID: 832b5299d9d9
Revises: 0e904d1058c0
Create Date: 2026-05-07 13:34:52.714473

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '832b5299d9d9'
down_revision: Union[str, None] = '0e904d1058c0'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add goal_alerts column with default true
    op.add_column('user_notification_prefs', sa.Column('goal_alerts', sa.Boolean(), server_default='true', nullable=False))


def downgrade() -> None:
    op.drop_column('user_notification_prefs', 'goal_alerts')
