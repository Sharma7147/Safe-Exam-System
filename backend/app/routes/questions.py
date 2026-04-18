from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Exam, Question
from app.schemas import QuestionCreate, QuestionResponse, QuestionUpdate, QuestionForStudent
from app.auth import get_current_user

router = APIRouter(prefix="/api/questions", tags=["questions"])


# ── Public student route (before parameterised routes to avoid conflicts) ──

@router.get("/student/{exam_id}", response_model=list[QuestionForStudent])
def get_questions_for_student(
    exam_id: int,
    db: Session = Depends(get_db),
):
    """Get questions for student (no auth required, correct answers excluded)"""
    questions = (
        db.query(Question)
        .filter(Question.exam_id == exam_id)
        .order_by(Question.sequence)
        .all()
    )
    return questions


# ── Authenticated examiner routes ──

@router.post("/exam/{exam_id}", response_model=QuestionResponse, status_code=status.HTTP_201_CREATED)
def add_question(
    exam_id: int,
    question_data: QuestionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Add question to exam"""
    # Get exam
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
            detail="You don't have permission to add questions to this exam",
        )

    # Create question
    new_question = Question(
        exam_id=exam_id,
        question_text=question_data.question_text,
        question_type=question_data.question_type,
        options=question_data.options,
        correct_answer=question_data.correct_answer,
        marks=question_data.marks,
        sequence=question_data.sequence,
    )

    db.add(new_question)
    db.commit()
    db.refresh(new_question)

    return new_question


@router.get("/exam/{exam_id}", response_model=list[QuestionResponse])
def get_questions_for_exam(
    exam_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all questions for an exam (examiner only)"""
    # Get exam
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
            detail="You don't have permission to view these questions",
        )

    questions = (
        db.query(Question)
        .filter(Question.exam_id == exam_id)
        .order_by(Question.sequence)
        .all()
    )
    return questions


@router.put("/{question_id}", response_model=QuestionResponse)
def update_question(
    question_id: int,
    question_data: QuestionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update question"""
    question = db.query(Question).filter(Question.id == question_id).first()

    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found",
        )

    # Verify ownership via exam
    exam = db.query(Exam).filter(Exam.id == question.exam_id).first()
    if not exam or exam.examiner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to update this question",
        )

    # Update fields
    update_data = question_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(question, field, value)

    db.commit()
    db.refresh(question)
    return question


@router.delete("/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_question(
    question_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete question"""
    question = db.query(Question).filter(Question.id == question_id).first()

    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found",
        )

    # Verify ownership via exam
    exam = db.query(Exam).filter(Exam.id == question.exam_id).first()
    if not exam or exam.examiner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to delete this question",
        )

    db.delete(question)
    db.commit()

    return None
