from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


class AttemptCreate(BaseModel):
    exam_link: str
    student_email: EmailStr
    student_name: str
    student_id: str


class AttemptResponse(BaseModel):
    id: int
    exam_id: int
    student_email: str
    student_name: str
    student_id: str
    start_time: datetime
    end_time: Optional[datetime] = None
    submitted_at: Optional[datetime] = None
    is_submitted: bool
    total_score: Optional[float] = None
    violation_count: int

    class Config:
        from_attributes = True


class AttemptSubmitResponse(AttemptResponse):
    pass
