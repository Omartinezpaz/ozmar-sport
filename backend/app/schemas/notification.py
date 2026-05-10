from pydantic import BaseModel, ConfigDict
from typing import Optional

class UserNotificationPrefSchema(BaseModel):
    id: int
    user_id: int
    push_web_enabled: bool
    push_mobile_enabled: bool
    telegram_enabled: bool
    email_enabled: bool
    pick_alerts: bool
    quiniela_reminders: bool
    marketing_updates: bool
    quiet_hours: Optional[dict] = None

    model_config = ConfigDict(from_attributes=True)
