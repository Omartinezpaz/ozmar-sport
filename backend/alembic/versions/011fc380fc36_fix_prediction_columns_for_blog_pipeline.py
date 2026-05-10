"""fix_prediction_columns_for_blog_pipeline

Revision ID: 011fc380fc36
Revises: ff8b35850b8c
Create Date: 2026-05-06 13:37:29.441972

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '011fc380fc36'
down_revision: Union[str, None] = 'ff8b35850b8c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Add missing columns with temporary nullability
    op.add_column('predictions', sa.Column('confidence', sa.String(length=20), nullable=True))
    op.add_column('predictions', sa.Column('stake_unit', sa.Float(), nullable=True))
    op.add_column('predictions', sa.Column('predicted_score_away', sa.Integer(), nullable=True))
    
    # 2. Copy data from misnamed column if it exists
    op.execute("UPDATE predictions SET predicted_score_away = predicted_away_score WHERE predicted_away_score IS NOT NULL")
    
    # 3. Set defaults for missing data
    op.execute("UPDATE predictions SET stake_unit = 1.0 WHERE stake_unit IS NULL")
    op.execute("UPDATE predictions SET confidence = 'medium' WHERE confidence IS NULL")
    op.execute("UPDATE predictions SET predicted_score_away = 0 WHERE predicted_score_away IS NULL")
    
    # 4. Enforce constraints
    op.alter_column('predictions', 'stake_unit', nullable=False)
    op.alter_column('predictions', 'predicted_score_away', nullable=False)
    
    # 5. Cleanup redundant/misnamed columns
    op.drop_column('predictions', 'predicted_away_score')
    op.drop_column('predictions', 'ai_analysis')

def downgrade() -> None:
    op.add_column('predictions', sa.Column('ai_analysis', sa.VARCHAR(length=10000), autoincrement=False, nullable=True))
    op.add_column('predictions', sa.Column('predicted_away_score', sa.INTEGER(), autoincrement=False, nullable=True))
    
    op.execute("UPDATE predictions SET predicted_away_score = predicted_score_away")
    op.alter_column('predictions', 'predicted_away_score', nullable=False)
    
    op.drop_column('predictions', 'predicted_score_away')
    op.drop_column('predictions', 'stake_unit')
    op.drop_column('predictions', 'confidence')
