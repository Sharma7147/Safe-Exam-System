from sqlalchemy import Column, Integer, String, DateTime, Boolean, Float, ForeignKey, func
from sqlalchemy.orm import relationship
from app.database import Base


class Attempt(Base):
    __tablename__ = "attempts"

    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exams.id", ondelete="CASCADE"), nullable=False)
    student_email = Column(String(255), nullable=False)
    student_name = Column(String(255))
    student_id = Column(String(255))
    start_time = Column(DateTime(timezone=True), nullable=False)
    end_time = Column(DateTime(timezone=True))
    submitted_at = Column(DateTime(timezone=True))
    is_submitted = Column(Boolean, default=False)
    total_score = Column(Float)
    violation_count = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    answers = relationship("Answer", cascade="all, delete-orphan", backref="attempt")
    violations = relationship("Violation", cascade="all, delete-orphan", backref="attempt")
