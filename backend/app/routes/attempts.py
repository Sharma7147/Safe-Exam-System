from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from app.database import get_db
from app.models import Exam, Attempt, Question, Answer, User
from app.schemas import AttemptCreate, AttemptResponse
from app.auth import get_current_user
from typing import Optional

router = APIRouter(prefix="/api/attempts", tags=["attempts"])


# ── Examiner route (literal path segment, must be before /{attempt_id}) ──

@router.get("/exam/{exam_id}", response_model=dict)
def get_exam_attempts(
    exam_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all student attempts for a specific exam — examiner only."""
    # Verify exam exists and belongs to this examiner
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found",
        )
    if exam.examiner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to view these submissions",
        )

    # Fetch all questions for this exam (ordered)
    questions = (
        db.query(Question)
        .filter(Question.exam_id == exam_id)
        .order_by(Question.sequence)
        .all()
    )
    total_marks = sum(q.marks for q in questions)

    # Fetch all attempts (most recent first)
    attempts = (
        db.query(Attempt)
        .filter(Attempt.exam_id == exam_id)
        .order_by(Attempt.start_time.desc())
        .all()
    )

    serialized_attempts = []
    for attempt in attempts:
        # Build a quick lookup: question_id → Answer row
        answer_map = {a.question_id: a for a in attempt.answers}

        # Merge every question with its answer (or None if not answered)
        answers_data = []
        for q in questions:
            ans = answer_map.get(q.id)
            answers_data.append({
                "question_id": q.id,
                "question_text": q.question_text,
                "question_type": q.question_type,
                "marks": q.marks,
                "sequence": q.sequence,
                "options": q.options,
                "correct_answer": q.correct_answer,          # visible to examiner only
                "answer_text": ans.answer_text if ans else None,
                "is_correct": ans.is_correct if ans else None,
                "score_obtained": ans.score_obtained if ans else None,
            })

        serialized_attempts.append({
            "id": attempt.id,
            "student_name": attempt.student_name,
            "student_email": attempt.student_email,
            "student_id": attempt.student_id,
            "start_time": attempt.start_time.isoformat() if attempt.start_time else None,
            "end_time": attempt.end_time.isoformat() if attempt.end_time else None,
            "submitted_at": attempt.submitted_at.isoformat() if attempt.submitted_at else None,
            "is_submitted": attempt.is_submitted,
            "total_score": attempt.total_score,
            "violation_count": attempt.violation_count or 0,
            "answers": answers_data,
        })

    return {
        "exam": {
            "id": exam.id,
            "title": exam.title,
            "description": exam.description,
            "duration": exam.duration,
            "total_questions": len(questions),
            "total_marks": total_marks,
        },
        "attempts": serialized_attempts,
    }


# ── Student self-service routes (literal segments → must be before /{attempt_id}) ──

@router.get("/find", response_model=dict)
def find_submitted_attempt(
    exam_link: str,
    student_email: str,
    db: Session = Depends(get_db),
):
    """
    Find a previously SUBMITTED attempt by exam link + student email.
    Returns {attempt_id, is_submitted} if found, else 404.
    Used by ExamEntry to redirect returning students to their review page.
    """
    exam = db.query(Exam).filter(Exam.exam_link == exam_link).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found",
        )

    attempt = (
        db.query(Attempt)
        .filter(
            Attempt.exam_id == exam.id,
            Attempt.student_email == student_email,
            Attempt.is_submitted == True,  # noqa: E712
        )
        .order_by(Attempt.submitted_at.desc())
        .first()
    )

    if not attempt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No submitted attempt found for this email",
        )

    return {"attempt_id": attempt.id, "is_submitted": attempt.is_submitted}


@router.get("/result/{attempt_id}", response_model=dict)
def get_attempt_result(
    attempt_id: int,
    db: Session = Depends(get_db),
):
    """
    Detailed question-by-question result for a submitted attempt.
    Returned to the student so they can review what they got right/wrong.
    Includes correct_answer for MCQ questions.
    """
    attempt = db.query(Attempt).filter(Attempt.id == attempt_id).first()
    if not attempt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attempt not found",
        )
    if not attempt.is_submitted:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Results are only available after the exam has been submitted",
        )

    exam = db.query(Exam).filter(Exam.id == attempt.exam_id).first()
    questions = (
        db.query(Question)
        .filter(Question.exam_id == attempt.exam_id)
        .order_by(Question.sequence)
        .all()
    )
    total_marks = sum(q.marks for q in questions)

    # Build a quick lookup: question_id → Answer row
    answer_map = {a.question_id: a for a in attempt.answers}

    question_results = []
    for q in questions:
        ans = answer_map.get(q.id)
        question_results.append({
            "id": q.id,
            "question_text": q.question_text,
            "question_type": q.question_type,
            "marks": q.marks,
            "sequence": q.sequence,
            "options": q.options,
            # correct_answer revealed after submission for learning purposes
            "correct_answer": q.correct_answer if q.question_type == "mcq" else None,
            "student_answer": ans.answer_text if ans else None,
            "is_correct": ans.is_correct if ans else None,
            "score_obtained": ans.score_obtained if ans else 0,
        })

    return {
        "id": attempt.id,
        "student_name": attempt.student_name,
        "student_email": attempt.student_email,
        "student_id": attempt.student_id,
        "submitted_at": attempt.submitted_at.isoformat() if attempt.submitted_at else None,
        "total_score": attempt.total_score,
        "violation_count": attempt.violation_count or 0,
        "exam": {
            "id": exam.id,
            "title": exam.title,
            "description": exam.description,
            "total_marks": total_marks,
            "total_questions": len(questions),
        },
        "questions": question_results,
    }


# ── Student / public routes ──

@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
def start_exam(
    attempt_data: AttemptCreate,
    db: Session = Depends(get_db),
):
    """Start exam - create attempt record"""
    # Get exam by link
    exam = db.query(Exam).filter(Exam.exam_link == attempt_data.exam_link).first()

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

    # Create attempt
    new_attempt = Attempt(
        exam_id=exam.id,
        student_email=attempt_data.student_email,
        student_name=attempt_data.student_name,
        student_id=attempt_data.student_id,
        start_time=datetime.now(timezone.utc),
    )

    db.add(new_attempt)
    db.commit()
    db.refresh(new_attempt)

    # Get questions (without correct answers — hidden from students)
    questions = (
        db.query(Question)
        .filter(Question.exam_id == exam.id)
        .order_by(Question.sequence)
        .all()
    )

    return {
        "attempt_id": new_attempt.id,
        "exam": {
            "id": exam.id,
            "title": exam.title,
            "description": exam.description,
            "duration": exam.duration,
        },
        "questions": [
            {
                "id": q.id,
                "question_text": q.question_text,
                "question_type": q.question_type,
                "marks": q.marks,
                "sequence": q.sequence,
                "options": q.options,
                # correct_answer intentionally excluded for students
            }
            for q in questions
        ],
    }


@router.get("/{attempt_id}", response_model=dict)
def get_attempt(
    attempt_id: int,
    db: Session = Depends(get_db),
):
    """Get attempt details (used by SubmissionScreen)"""
    attempt = db.query(Attempt).filter(Attempt.id == attempt_id).first()

    if not attempt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attempt not found",
        )

    answers = db.query(Answer).filter(Answer.attempt_id == attempt_id).all()

    return {
        "id": attempt.id,
        "exam_id": attempt.exam_id,
        "student_email": attempt.student_email,
        "student_name": attempt.student_name,
        "student_id": attempt.student_id,
        "start_time": attempt.start_time,
        "end_time": attempt.end_time,
        "submitted_at": attempt.submitted_at,        # ← was missing (Bug fix)
        "is_submitted": attempt.is_submitted,
        "total_score": attempt.total_score,           # ← was missing (Bug fix — score always 0)
        "violation_count": attempt.violation_count or 0,
        "answers": [
            {
                "id": a.id,
                "question_id": a.question_id,
                "answer_text": a.answer_text,
                "is_correct": a.is_correct,
                "score_obtained": a.score_obtained,
            }
            for a in answers
        ],
    }


@router.post("/{attempt_id}/answers", response_model=dict, status_code=status.HTTP_201_CREATED)
def submit_answer(
    attempt_id: int,
    answer_data: dict,
    db: Session = Depends(get_db),
):
    """Submit/save a single answer for a question"""
    attempt = db.query(Attempt).filter(Attempt.id == attempt_id).first()

    if not attempt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attempt not found",
        )

    if attempt.is_submitted:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This exam has already been submitted",
        )

    question_id = answer_data.get("question_id")
    answer_text = (answer_data.get("answer_text") or "").strip()

    if not question_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="question_id is required",
        )

    question = db.query(Question).filter(Question.id == question_id).first()
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found",
        )

    # ── Evaluate the answer ──
    if question.question_type == "mcq":
        if question.correct_answer and answer_text:
            # Case-insensitive comparison for robustness
            is_correct = answer_text.strip().upper() == question.correct_answer.strip().upper()
            score_obtained = float(question.marks) if is_correct else 0.0
        else:
            # Empty answer or no correct answer defined
            is_correct = False
            score_obtained = 0.0
    else:
        # Subjective: pending manual grading
        is_correct = None
        score_obtained = None

    # Upsert: update if answer already exists for this question in this attempt
    existing_answer = db.query(Answer).filter(
        Answer.attempt_id == attempt_id,
        Answer.question_id == question_id,
    ).first()

    if existing_answer:
        existing_answer.answer_text = answer_text
        existing_answer.is_correct = is_correct
        existing_answer.score_obtained = score_obtained
        db.commit()
        db.refresh(existing_answer)
        return {
            "id": existing_answer.id,
            "question_id": existing_answer.question_id,
            "answer_text": existing_answer.answer_text,
            "is_correct": existing_answer.is_correct,
            "score_obtained": existing_answer.score_obtained,
        }
    else:
        new_answer = Answer(
            attempt_id=attempt_id,
            question_id=question_id,
            answer_text=answer_text,
            is_correct=is_correct,
            score_obtained=score_obtained,
        )
        db.add(new_answer)
        db.commit()
        db.refresh(new_answer)
        return {
            "id": new_answer.id,
            "question_id": new_answer.question_id,
            "answer_text": new_answer.answer_text,
            "is_correct": new_answer.is_correct,
            "score_obtained": new_answer.score_obtained,
        }


@router.post("/{attempt_id}/submit", response_model=dict)
def submit_exam(
    attempt_id: int,
    db: Session = Depends(get_db),
):
    """Finalise and submit the exam"""
    attempt = db.query(Attempt).filter(Attempt.id == attempt_id).first()

    if not attempt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attempt not found",
        )

    if attempt.is_submitted:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This exam has already been submitted",
        )

    # Re-evaluate all MCQ answers before computing the final score
    # (ensures score is accurate even if some auto-saves used stale data)
    answers = db.query(Answer).filter(Answer.attempt_id == attempt_id).all()
    total_score = 0.0

    for answer in answers:
        question = db.query(Question).filter(Question.id == answer.question_id).first()
        if question and question.question_type == "mcq" and question.correct_answer:
            answer_text = (answer.answer_text or "").strip()
            if answer_text:
                is_correct = answer_text.upper() == question.correct_answer.strip().upper()
                answer.is_correct = is_correct
                answer.score_obtained = float(question.marks) if is_correct else 0.0
            else:
                answer.is_correct = False
                answer.score_obtained = 0.0
        # Subjective: score_obtained remains None until manually graded

        if answer.score_obtained is not None:
            total_score += answer.score_obtained

    # Finalise the attempt
    attempt.end_time = datetime.now(timezone.utc)
    attempt.submitted_at = datetime.now(timezone.utc)
    attempt.is_submitted = True
    attempt.total_score = total_score

    db.commit()
    db.refresh(attempt)

    return {
        "id": attempt.id,
        "exam_id": attempt.exam_id,
        "is_submitted": attempt.is_submitted,
        "submitted_at": attempt.submitted_at,
        "total_score": attempt.total_score,
        "violation_count": attempt.violation_count or 0,
    }
