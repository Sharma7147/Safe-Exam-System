# Safe Examination System - Quick Start Guide

## 🚀 Get Started in 10 Minutes

This guide will help you set up and run the Safe Examination System locally.

## Prerequisites

Before starting, make sure you have installed:

- **PostgreSQL 12+** ([Download](https://www.postgresql.org/download/))
- **Python 3.8+** ([Download](https://www.python.org/downloads/))
- **Node.js 14+** ([Download](https://nodejs.org/))

## Step 1: Set Up PostgreSQL Database

### Windows/Mac/Linux:

1. Start PostgreSQL server (usually runs automatically)

2. Create database:
```bash
# Open PostgreSQL terminal (psql)
psql -U postgres

# Create database
CREATE DATABASE safe_exam_db;

# Exit
\q
```

3. Load schema and sample data:
```bash
# From project root
psql -U postgres -d safe_exam_db -f DATABASE_SCHEMA.sql
```

✅ Database is ready!

## Step 2: Set Up Backend

### Terminal 1 (Backend):

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Edit .env - update DATABASE_URL if needed
# DATABASE_URL=postgresql://postgres:password@localhost:5432/safe_exam_db

# Start backend server
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
```

✅ Backend is running at `http://localhost:8000`

Check API docs: [http://localhost:8000/docs](http://localhost:8000/docs)

## Step 3: Set Up Frontend

### Terminal 2 (Frontend):

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start frontend development server
npm start
```

React will open automatically at `http://localhost:3000`

✅ Frontend is running at `http://localhost:3000`

## Step 4: Test the System

### Create an Exam (As Examiner):

1. Go to [http://localhost:3000](http://localhost:3000)
2. Click "Sign Up"
3. Create examiner account:
   - Email: `your-email@test.com`
   - Username: `examiner1`
   - Full Name: `Your Name`
   - Password: `password123`
   - Keep role as "examiner"
4. Click "Sign Up"
5. Click "+ Create Exam" on dashboard
6. Fill exam details:
   - Title: "Test Quiz"
   - Description: "My first test"
   - Duration: "30" minutes
   - Click "Next"
7. Add questions:
   - Question: "What is 2+2?"
   - Type: "MCQ"
   - Option A: "3"
   - Option B: "4" ← Select as correct
   - Option C: "5"
   - Option D: "6"
   - Click "Add Question"
8. Click "Create Exam"
9. Copy the exam link

### Take an Exam (As Student):

1. Open the exam link in a new tab/incognito window
2. Fill in student details:
   - Name: "John Student"
   - Email: "john@test.com"
   - ID: "12345"
3. Click "Start Exam"
4. Answer the question
5. Click "Submit Exam"
6. See results confirmation

✅ System is working!

## 🔧 Configuration

### Backend (.env)
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/safe_exam_db
SECRET_KEY=your-random-secret-key-at-least-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
DEBUG=True
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:8000/api
```

## 📚 API Documentation

Interactive API docs available at: [http://localhost:8000/docs](http://localhost:8000/docs)

### Key Endpoints:

**Authentication**
- `POST /api/auth/signup` - Register
- `POST /api/auth/login` - Login

**Exams**
- `POST /api/exams` - Create exam
- `GET /api/exams` - List exams
- `POST /api/questions/exam/{id}` - Add question

**Student Exam**
- `POST /api/attempts` - Start exam
- `POST /api/attempts/{id}/answers` - Save answer
- `POST /api/attempts/{id}/submit` - Submit exam

## 🔒 Security Features

While taking an exam, the system enforces:

✅ **Tab Switch Detection** - Detects alt+tab, window switching
✅ **Copy-Paste Disabled** - Cannot copy-paste text
✅ **Right-Click Disabled** - Context menu disabled
✅ **Fullscreen Mode** - Exam runs in fullscreen
⚠️ **Violation Warnings** - 3 violations = auto-submit

## 🐛 Troubleshooting

### Can't connect to database?
```bash
psql -U postgres -c "SELECT version();"
```
If this fails, PostgreSQL isn't running. Start PostgreSQL service.

### Port 8000 already in use?
```bash
# Kill process on port 8000
# Windows:
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:8000 | xargs kill -9

# Or use different port:
python -m uvicorn app.main:app --port 8001
```

### Port 3000 already in use?
```bash
# Use different port:
PORT=3001 npm start
```

### "Module not found" errors?
```bash
# Reinstall dependencies
pip install -r requirements.txt      # Backend
npm install                           # Frontend
```

### API CORS errors?
Check that:
1. Backend is running on `http://localhost:8000`
2. Frontend is running on `http://localhost:3000`
3. `.env` files are set correctly

## 📂 File Structure
```
Safe-Exam-System/
├── backend/              ← FastAPI server
├── frontend/             ← React client
└── DATABASE_SCHEMA.sql   ← Database setup
```

## 🌍 Next Steps

1. **Explore the Code:**
   - Backend: `backend/app/routes/` - API endpoints
   - Frontend: `frontend/src/components/` - UI components

2. **Customize:**
   - Edit CSS: `frontend/src/styles/index.css`
   - Add questions: Use Dashboard
   - Modify security: `frontend/src/services/violationDetector.js`

3. **Deploy:**
   - Backend → AWS/Heroku/DigitalOcean
   - Frontend → Vercel/Netlify/AWS S3

## 📖 Documentation

- **Full Setup:** See `README.md` in project root
- **Backend Docs:** See `backend/README.md`
- **Frontend Docs:** See `frontend/README.md`
- **API Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)

## ✨ Features Included

✅ Complete authentication system with JWT
✅ Exam creation with MCQ and subjective questions
✅ Student exam interface with timer
✅ Auto-saving answers
✅ Question navigation
✅ Anti-cheating detection and enforcement
✅ Violation tracking and warnings
✅ Score calculation
✅ Results display
✅ Responsive design
✅ Clean, minimal UI

## 🎓 Sample Test Flow

1. **Create Exam** (Examiner Dashboard)
   - Title: "Biology Quiz"
   - Duration: 15 minutes
   - Add 3-5 questions
   - Get exam link

2. **Share Link** 
   - Copy and send to students

3. **Take Exam** (Student)
   - Open link
   - Enter details
   - Answer questions
   - Submit

4. **View Results** (Back in examiner dashboard)
   - See submission
   - Check score
   - View violations

---

**You're all set!** 🎉

Need help? Check the main README.md or API documentation.

Good luck! 📝
