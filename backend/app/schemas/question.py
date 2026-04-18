from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Dict, Any


class QuestionBase(BaseModel):
    question_text: str
    question_type: str  # 'mcq' or 'subjective'
    marks: int = 1
    sequence: Optional[int] = None


class QuestionCreate(QuestionBase):
    options: Optional[Dict[str, Any]] = None
    correct_answer: Optional[str] = None


class QuestionUpdate(BaseModel):
    question_text: Optional[str] = None
    question_type: Optional[str] = None
    options: Optional[Dict[str, Any]] = None
    correct_answer: Optional[str] = None
    marks: Optional[int] = None
    sequence: Optional[int] = None


class QuestionResponse(QuestionBase):
    id: int
    exam_id: int
    options: Optional[Dict[str, Any]] = None
    correct_answer: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class QuestionForStudent(BaseModel):
    id: int
    question_text: str
    question_type: str
    marks: int
    sequence: Optional[int] = None  # nullable in DB
    options: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True
