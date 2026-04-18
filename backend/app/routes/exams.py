from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session
from uuid import uuid4
import base64
from app.database import get_db
from app.models import User, Exam
from app.schemas import ExamCreate, ExamResponse, ExamDetailResponse, ExamUpdate
from app.auth import get_current_user

router = APIRouter(prefix="/api/exams", tags=["exams"])


def generate_exam_link() -> str:
    """Generate a unique exam link"""
    return base64.urlsafe_b64encode(uuid4().bytes).decode().rstrip("=")[:20]


# ── Public link-based routes (MUST be before /{exam_id} to avoid param conflicts) ──

@router.get("/link/{exam_link}", response_model=dict)
def validate_exam_link(exam_link: str, db: Session = Depends(get_db)):
    """Validate exam link (no auth required)"""
    exam = db.query(Exam).filter(Exam.exam_link == exam_link).first()

    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found",
        )

    if not exam.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This exam is not active",
        )

    return {"valid": True, "exam_id": exam.id}


@router.get("/link/{exam_link}/details", response_model=dict)
def get_exam_details_by_link(exam_link: str, db: Session = Depends(get_db)):
    """Get exam details by link (no auth required)"""
    exam = db.query(Exam).filter(Exam.exam_link == exam_link).first()

    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found",
        )

    if not exam.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This exam is not active",
        )

    return {
        "id": exam.id,
        "title": exam.title,
        "description": exam.description,
        "duration": exam.duration,
        "exam_link": exam.exam_link,
    }


# ── Authenticated examiner routes ──

@router.post("", response_model=ExamResponse, status_code=status.HTTP_201_CREATED)
def create_exam(
    exam_data: ExamCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new exam"""
    # Verify user is examiner
    if current_user.role != "examiner":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only examiners can create exams",
        )

    # Generate unique exam link
    exam_link = generate_exam_link()

    # Create exam
    new_exam = Exam(
        examiner_id=current_user.id,
        title=exam_data.title,
        description=exam_data.description,
        duration=exam_data.duration,
        exam_link=exam_link,
        is_active=exam_data.is_active,
    )

    db.add(new_exam)
    db.commit()
    db.refresh(new_exam)

    return new_exam


@router.get("", response_model=list[ExamResponse])
def list_exams(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all exams for current examiner"""
    # Verify user is examiner
    if current_user.role != "examiner":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only examiners can list exams",
        )

    exams = db.query(Exam).filter(Exam.examiner_id == current_user.id).all()
    return exams


@router.get("/{exam_id}", response_model=ExamDetailResponse)
def get_exam(
    exam_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get exam details"""
    exam = db.query(Exam).filter(Exam.id == exam_id).first()

    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found",
        )

    # Verify ownership
    if exam.examiner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to view this exam",
        )

    return exam


@router.put("/{exam_id}", response_model=ExamResponse)
def update_exam(
    exam_id: int,
    exam_data: ExamUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update exam"""
    exam = db.query(Exam).filter(Exam.id == exam_id).first()

    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found",
        )

    # Verify ownership
    if exam.examiner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to update this exam",
        )

    # Update fields
    update_data = exam_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(exam, field, value)

    db.commit()
    db.refresh(exam)
    return exam


@router.delete("/{exam_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_exam(
    exam_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete exam"""
    exam = db.query(Exam).filter(Exam.id == exam_id).first()

    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found",
        )

    # Verify ownership
    if exam.examiner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to delete this exam",
        )

    db.delete(exam)
    db.commit()

    return None
