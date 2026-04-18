from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Attempt, Violation
from app.schemas import ViolationCreate, ViolationResponse
from typing import List

router = APIRouter(prefix="/api/violations", tags=["violations"])

# Constant for max violations
MAX_VIOLATIONS = 3


@router.post("/{attempt_id}", response_model=dict, status_code=status.HTTP_201_CREATED)
def log_violation(
    attempt_id: int,
    violation_data: ViolationCreate,
    db: Session = Depends(get_db),
):
    """Log a violation for an attempt"""
    attempt = db.query(Attempt).filter(Attempt.id == attempt_id).first()

    if not attempt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attempt not found",
        )

    if attempt.is_submitted:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot log violations after exam is submitted",
        )

    # Increment violation count
    attempt.violation_count = (attempt.violation_count or 0) + 1
    violation_count = attempt.violation_count

    # Log violation
    new_violation = Violation(
        attempt_id=attempt_id,
        violation_type=violation_data.violation_type,
        violation_count=violation_count,
    )

    db.add(new_violation)
    db.commit()
    db.refresh(new_violation)

    # Check if should auto-submit
    should_auto_submit = violation_count >= MAX_VIOLATIONS

    return {
        "violation_id": new_violation.id,
        "violation_count": violation_count,
        "max_violations": MAX_VIOLATIONS,
        "should_auto_submit": should_auto_submit,
    }


@router.get("/{attempt_id}", response_model=List[ViolationResponse])
def get_violations(
    attempt_id: int,
    db: Session = Depends(get_db),
):
    """Get all violations for an attempt"""
    attempt = db.query(Attempt).filter(Attempt.id == attempt_id).first()

    if not attempt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attempt not found",
        )

    violations = db.query(Violation).filter(Violation.attempt_id == attempt_id).all()
    return violations


@router.get("/{attempt_id}/count", response_model=dict)
def get_violation_count(
    attempt_id: int,
    db: Session = Depends(get_db),
):
    """Get violation count for an attempt"""
    attempt = db.query(Attempt).filter(Attempt.id == attempt_id).first()

    if not attempt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attempt not found",
        )

    return {
        "violation_count": attempt.violation_count or 0,
        "max_violations": MAX_VIOLATIONS,
        "remaining_violations": max(0, MAX_VIOLATIONS - (attempt.violation_count or 0)),
    }
