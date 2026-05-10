# backend/app/schemas/content.py
from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, ConfigDict

class ContentBlockBase(BaseModel):
    section_slug: str
    content_type: str
    title: Optional[str] = None
    config_json: dict = {}
    is_active: bool = True
    order_index: int = 0
    target_audience: str = "all"

class ContentBlockCreate(ContentBlockBase):
    pass

class ContentBlockUpdate(BaseModel):
    section_slug: Optional[str] = None
    content_type: Optional[str] = None
    title: Optional[str] = None
    config_json: Optional[dict] = None
    is_active: Optional[bool] = None
    order_index: Optional[int] = None
    target_audience: Optional[str] = None

class ContentBlockPublic(BaseModel):
    id: int
    section_slug: str
    content_type: str
    title: Optional[str] = None
    config_json: dict
    order_index: int
    target_audience: str
    is_active: bool
    
    model_config = ConfigDict(from_attributes=True)

class AdSlotCreate(BaseModel):
    slot_name: str
    ad_type: str = "image"
    content_url: Optional[str] = None
    click_url: Optional[str] = None
    config_json: dict = {}
    is_active: bool = True

class AdSlotPublic(BaseModel):
    id: int
    slot_name: str
    ad_type: str
    content_url: Optional[str] = None
    click_url: Optional[str] = None
    config_json: dict
    impression_count: int
    click_count: int
    is_active: bool
    
    model_config = ConfigDict(from_attributes=True)

class CommentCreate(BaseModel):
    section_ref: str
    content: str

class CommentUserInfo(BaseModel):
    username: str
    role: str

class CommentPublic(BaseModel):
    id: int
    user_id: int
    content: str
    created_at: datetime
    user: Optional[CommentUserInfo] = None
    
    model_config = ConfigDict(from_attributes=True)
