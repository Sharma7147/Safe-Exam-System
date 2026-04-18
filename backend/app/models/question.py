from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, func
from sqlalchemy.dialects.postgresql import JSON
from sqlalchemy.orm import relationship
from app.database import Base


class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exams.id", ondelete="CASCADE"), nullable=False)
    question_text = Column(Text, nullable=False)
    question_type = Column(String(50), nullable=False)  # 'mcq' or 'subjective'
    options = Column(JSON)  # for MCQ: {"A": "...", "B": "...", ...}
    correct_answer = Column(String(255))  # for MCQ
    marks = Column(Integer, default=1)
    sequence = Column(Integer)  # question order
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # Relationships
    answers = relationship("Answer", cascade="all, delete-orphan", backref="question")
