from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field

class BlogPostBase(BaseModel):
    title: str = Field(..., max_length=300)
    slug: str = Field(..., max_length=300)
    content: str
    excerpt: Optional[str] = Field(None, max_length=500)
    cover_image: Optional[str] = Field(None, max_length=500)
    is_published: bool = False
    is_ai_generated: bool = True
    meta_title: Optional[str] = Field(None, max_length=200)
    meta_description: Optional[str] = Field(None, max_length=500)
    tags: List[str] = []

class BlogPostCreate(BlogPostBase):
    pass

class BlogPostUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=300)
    slug: Optional[str] = Field(None, max_length=300)
    content: Optional[str] = None
    excerpt: Optional[str] = Field(None, max_length=500)
    cover_image: Optional[str] = Field(None, max_length=500)
    is_published: Optional[bool] = None
    is_ai_generated: Optional[bool] = None
    meta_title: Optional[str] = Field(None, max_length=200)
    meta_description: Optional[str] = Field(None, max_length=500)
    tags: Optional[List[str]] = None

class BlogPostPublic(BlogPostBase):
    id: int
    author_id: Optional[int]
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime]

    class Config:
        from_attributes = True
