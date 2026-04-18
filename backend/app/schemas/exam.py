from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class ExamBase(BaseModel):
    title: str
    description: Optional[str] = None
    duration: int  # in minutes
    is_active: bool = True


class ExamCreate(ExamBase):
    pass


class ExamUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    duration: Optional[int] = None
    is_active: Optional[bool] = None


class ExamResponse(ExamBase):
    id: int
    examiner_id: int
    exam_link: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ExamDetailResponse(ExamResponse):
    questions: Optional[List] = []
