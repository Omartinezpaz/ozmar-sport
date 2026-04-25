"""add_admin_content_models

Revision ID: 9523fc731cbb
Revises: 2969e9cebb8f
Create Date: 2026-04-23 14:35:39.628939

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '9523fc731cbb'
down_revision: Union[str, None] = '2969e9cebb8f'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    from sqlalchemy.dialects.postgresql import JSONB
    # Tabla admin_content_blocks
    op.create_table(
        "admin_content_blocks",
        sa.Column("id", sa.Integer, primary_key=True, index=True),
        sa.Column("section_slug", sa.String(50), nullable=False, index=True),
        sa.Column("content_type", sa.String(30), nullable=False),
        sa.Column("title", sa.String(200)),
        sa.Column("config_json", JSONB, default=dict),
        sa.Column("is_active", sa.Boolean, default=True, index=True),
        sa.Column("order_index", sa.Integer, default=0, index=True),
        sa.Column("target_audience", sa.String(20), default="all"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), onupdate=sa.func.now()),
    )
    op.create_index("idx_content_section_active", "admin_content_blocks", ["section_slug", "is_active"])
    op.create_index("idx_content_order", "admin_content_blocks", ["section_slug", "order_index"])
    op.create_index("idx_content_audience", "admin_content_blocks", ["target_audience", "is_active"])
    
    # Tabla ad_slots
    op.create_table(
        "ad_slots",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("slot_name", sa.String(50), unique=True, nullable=False, index=True),
        sa.Column("ad_type", sa.String(20), nullable=False),
        sa.Column("content_url", sa.String(500)),
        sa.Column("click_url", sa.String(500)),
        sa.Column("config_json", JSONB, default=dict),
        sa.Column("impression_count", sa.Integer, default=0),
        sa.Column("click_count", sa.Integer, default=0),
        sa.Column("is_active", sa.Boolean, default=True),
        sa.Column("start_date", sa.DateTime(timezone=True)),
        sa.Column("end_date", sa.DateTime(timezone=True)),
    )
    op.create_index("idx_ad_active_dates", "ad_slots", ["is_active", "start_date", "end_date"])
    
    # Tabla user_comments
    op.create_table(
        "user_comments",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("user_id", sa.Integer, sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("section_ref", sa.String(50), nullable=False),
        sa.Column("content", sa.String(1000), nullable=False),
        sa.Column("is_approved", sa.Boolean, default=False, index=True),
        sa.Column("parent_id", sa.Integer, sa.ForeignKey("user_comments.id")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("idx_comments_section_approved", "user_comments", ["section_ref", "is_approved", "created_at"])


def downgrade() -> None:
    op.drop_table("user_comments")
    op.drop_table("ad_slots")
    op.drop_table("admin_content_blocks")
