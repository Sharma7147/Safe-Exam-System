# Safe Examination System

A complete full-stack web application for secure online exams with advanced anti-cheating features.

## Project Overview

The Safe Examination System is a modern, web-based examination platform designed to provide a secure and distraction-free environment for conducting online assessments. It features role-based access for examiners and students, comprehensive anti-cheating measures, and real-time violation tracking.

### Key Features

**For Examiners:**
- Create and manage exams with ease
- Add Multiple Choice Questions (MCQ) and subjective questions
- Set exam duration and auto-expiring exam links
- Monitor all student submissions
- View detailed results and analytics
- Track violations and suspicious activity

**For Students:**
- Clean, distraction-free exam interface
- Auto-saving answers every 10 seconds
- Real-time timer with warnings
- Smooth question navigation
- Clear violation alerts

**Security Features:**
- 🔒 **Tab Switch Detection** - Detects when student switches tabs/windows
- 🚫 **Copy-Paste Prevention** - Disables copy, cut, and paste operations
- 🖱️ **Right-Click Prevention** - Disables right-click context menu
- 📺 **Fullscreen Enforcement** - Exam must be taken in fullscreen mode
- ⚠️ **Violation Tracking** - Automatic logging of all security violations
- 🔐 **Auto-Submit** - Auto-submits exam after 3 violations
- 🔑 **JWT Authentication** - Secure user authentication

## Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, React Router, Axios, CSS3 |
| **Backend** | FastAPI, SQLAlchemy ORM, Pydantic |
| **Database** | PostgreSQL 12+ |
| **Authentication** | JWT (JSON Web Tokens) |
| **Security** | Passlib (bcrypt), python-jose |

## Project Structure

```
Safe-Exam-System/
├── backend/                    # FastAPI backend
│   ├── app/
│   │   ├── models/            # SQLAlchemy models
│   │   ├── schemas/           # Pydantic schemas
│   │   ├── routes/            # API routes
│   │   ├── auth.py            # Authentication logic
│   │   ├── config.py          # Configuration
│   │   ├── database.py        # Database setup
│   │   └── main.py            # FastAPI app entry
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example           # Environment template
│   └── README.md              # Backend documentation
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── context/           # Context for state
│   │   ├── services/          # API service calls
│   │   ├── utils/             # Utility functions
│   │   ├── styles/            # CSS styling
│   │   ├── App.jsx            # Main App component
│   │   └── index.js           # React entry point
│   ├── package.json           # Node dependencies
│   ├── .env.example           # Environment template
│   └── README.md              # Frontend documentation
├── DATABASE_SCHEMA.sql        # PostgreSQL schema & sample data
└── README.md                  # This file
```

## Quick Start

### Prerequisites

- Python 3.8+
- PostgreSQL 12+
- Node.js 14+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up database:**
   ```bash
   # Create database (using PostgreSQL)
   psql -U postgres -c "CREATE DATABASE safe_exam_db;"
   
   # Load schema and sample data
   psql -U postgres -d safe_exam_db -f ../DATABASE_SCHEMA.sql
   ```

5. **Create .env file:**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and update:
   ```
   DATABASE_URL=postgresql://postgres:password@localhost:5432/safe_exam_db
   SECRET_KEY=your-secure-random-key-here
   ```

6. **Run server:**
   ```bash
   python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

   Server will be available at: `http://localhost:8000`
   
   API Docs: `http://localhost:8000/docs`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file:**
   ```bash
   cp .env.example .env
   ```

   The default value should work:
   ```
   REACT_APP_API_URL=http://localhost:8000/api
   ```

4. **Start development server:**
   ```bash
   npm start
   ```

   App will open at: `http://localhost:3000`

## Usage Guide

### For Examiners

1. **Sign Up:**
   - Go to `http://localhost:3000/signup`
   - Create an account with examiner role
   - Login with your credentials

2. **Create Exam:**
   - Navigate to Dashboard
   - Click "Create Exam"
   - Enter exam details (title, description, duration)
   - Add questions (MCQ or subjective)
   - Save and get unique exam link

3. **Share Exam:**
   - Copy the generated exam link
   - Share with students
   - Monitor students via dashboard

4. **View Results:**
   - Access student submissions
   - View scores and violations
   - Download results if needed

### For Students

1. **Take Exam:**
   - Open exam link provided by examiner
   - Enter your details (name, email, student ID)
   - Start exam - automatically enters fullscreen
   - Answer questions (answers auto-save)

2. **During Exam:**
   - Watch timer for remaining time
   - Navigate between questions
   - See violation warnings if any
   - Cannot switch tabs successfully

3. **Submit:**
   - Click "Submit Exam" when done
   - Or time expires automatically
   - Or after 3 violations
   - View submission confirmation

## API Endpoints

### Authentication
```
POST   /api/auth/signup          - Register new user
POST   /api/auth/login           - Login user
POST   /api/auth/refresh         - Refresh token
```

### Exams
```
POST   /api/exams                - Create exam (examiner only)
GET    /api/exams                - List exams (examiner only)
GET    /api/exams/{id}           - Get exam details
PUT    /api/exams/{id}           - Update exam
DELETE /api/exams/{id}           - Delete exam
GET    /api/exams/link/{link}    - Validate exam link
```

### Questions
```
POST   /api/questions/exam/{id}  - Add question
GET    /api/questions/exam/{id}  - Get questions
GET    /api/{exam_id}/questions  - Get questions for student
PUT    /api/questions/{id}       - Update question
DELETE /api/questions/{id}       - Delete question
```

### Attempts & Answers
```
POST   /api/attempts             - Start exam
GET    /api/attempts/{id}        - Get attempt details
POST   /api/attempts/{id}/answers     - Save answer
POST   /api/attempts/{id}/submit      - Submit exam
```

### Violations
```
POST   /api/violations/{id}      - Log violation
GET    /api/violations/{id}      - Get violations
GET    /api/violations/{id}/count    - Get violation count
```

## Sample Credentials

After running `DATABASE_SCHEMA.sql`, sample data is available:

**Examiner:**
- Email: `examiner@safe-exam.com`
- Password: (bcrypt hashed, set in schema - or create new account)

**Sample Exams:**
- "Math Fundamentals Quiz" (30 mins)
- "Physics 101 Midterm" (45 mins)

## Database Schema

**Users Table**
- Stores examiner and student accounts
- Hashed passwords using bcrypt

**Exams Table**
- Exam definitions with duration and unique link
- Examiner ownership and active status

**Questions Table**
- Exam questions (MCQ and subjective)
- Options stored as JSON for MCQ
- Marks per question

**Attempts Table**
- Student exam submissions
- Timestamps and submission status
- Score and violation count

**Answers Table**
- Student answers to questions
- Correctness for MCQ
- Score obtained

**Violations Table**
- Security violation logs
- Violation type and timestamp
- Used to track and enforce limits

## Configuration

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@host/database
SECRET_KEY=your-secret-key-min-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
DEBUG=True
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:8000/api
```

## Security Considerations

1. **Password Hashing** - All passwords hashed with bcrypt
2. **JWT Tokens** - Short-lived access tokens (30 min default)
3. **CORS** - Configured for specific origins only
4. **Input Validation** - Pydantic validates all inputs
5. **Anti-Cheating** - Multiple layers of violation detection
6. **Rate Limiting** - Can be added via middleware
7. **HTTPS** - Use in production

## Production Deployment

### Backend

1. Create production `.env`:
   ```
   SECRET_KEY=<strong-random-key>
   DATABASE_URL=<production-db-url>
   DEBUG=False
   ```

2. Use production WSGI server:
   ```bash
   pip install gunicorn
   gunicorn app.main:app
   ```

3. Set up reverse proxy (nginx/Apache)

### Frontend

1. Build for production:
   ```bash
   npm run build
   ```

2. Deploy `build/` directory to static hosting
3. Configure API URL for production

## Troubleshooting

**Backend Connection Issues:**
```bash
# Test database connection
psql -U postgres -d safe_exam_db -c "SELECT * FROM users;"

# Check if backend is running
curl http://localhost:8000/api/health
```

**Frontend API Errors:**
- Check REACT_APP_API_URL in .env
- Ensure backend is running on port 8000
- Check browser console for CORS errors

**Database Issues:**
- Verify PostgreSQL is running
- Check DATABASE_URL format
- Run schema script again if needed

## Future Enhancements

- [ ] Randomize question order per student
- [ ] Implement question shuffling
- [ ] Add class management and batch uploads
- [ ] Real-time analytics dashboard
- [ ] File upload support for answers
- [ ] Peer review functionality
- [ ] Mobile app (React Native)
- [ ] Machine learning-based anomaly detection
- [ ] Two-factor authentication
- [ ] API rate limiting

## License

MIT License

## Support

For issues or questions:
1. Check the documentation in `/backend/README.md` and `/frontend/README.md`
2. Review API docs at `http://localhost:8000/docs`
3. Check browser console for client-side errors

## Contributing

This is a complete project implementation. For improvements or suggestions, refer to the Future Enhancements section.

---

**Safe Examination System** - Secure online exams made easy.
