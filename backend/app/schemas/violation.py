from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ViolationCreate(BaseModel):
    violation_type: str


class ViolationResponse(BaseModel):
    id: int
    attempt_id: int
    violation_type: str
    violation_count: Optional[int] = None  # nullable in DB
    logged_at: datetime

    class Config:
        from_attributes = True
