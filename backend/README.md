# Safe Exam System - Backend API

FastAPI-based backend for the Safe Examination System.

## Setup

### Prerequisites
- Python 3.8+
- PostgreSQL 12+

### Installation

1. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Create .env file (from .env.example):
```bash
cp .env.example .env
```

4. Update .env with your database credentials

5. Set up database:
```sql
psql -U postgres -f ../DATABASE_SCHEMA.sql
```

6. Run the server:
```bash
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API will be available at `http://localhost:8000`
API docs at `http://localhost:8000/docs`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new examiner
- `POST /api/auth/login` - Login user

### Exams
- `POST /api/exams` - Create exam
- `GET /api/exams` - List exams
- `GET /api/exams/{exam_id}` - Get exam details
- `PUT /api/exams/{exam_id}` - Update exam
- `DELETE /api/exams/{exam_id}` - Delete exam
- `GET /api/exams/link/{exam_link}` - Validate exam link

### Questions
- `POST /api/questions/exam/{exam_id}` - Add question
- `GET /api/questions/exam/{exam_id}` - Get exam questions
- `GET /api/{exam_id}/questions` - Get questions for student
- `PUT /api/questions/{question_id}` - Update question
- `DELETE /api/questions/{question_id}` - Delete question

### Attempts
- `POST /api/attempts` - Start exam
- `GET /api/attempts/{attempt_id}` - Get attempt
- `POST /api/attempts/{attempt_id}/answers` - Save answer
- `POST /api/attempts/{attempt_id}/submit` - Submit exam

### Violations
- `POST /api/violations/{attempt_id}` - Log violation
- `GET /api/violations/{attempt_id}` - Get violations
- `GET /api/violations/{attempt_id}/count` - Get violation count

## Database Schema

6 main tables:
- `users` - User accounts (examiners/students)
- `exams` - Exam definitions
- `questions` - Exam questions
- `attempts` - Student exam attempts
- `answers` - Student answers
- `violations` - Anti-cheating violations

## Configuration

Edit `.env` to configure:
- Database URL
- JWT secret key
- CORS origins
- Token expiry time
