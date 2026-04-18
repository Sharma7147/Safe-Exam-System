from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, func
from app.database import Base


class Violation(Base):
    __tablename__ = "violations"

    id = Column(Integer, primary_key=True, index=True)
    attempt_id = Column(Integer, ForeignKey("attempts.id", ondelete="CASCADE"), nullable=False)
    violation_type = Column(String(100), nullable=False)
    violation_count = Column(Integer)
    logged_at = Column(DateTime(timezone=True), server_default=func.now())
