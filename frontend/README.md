# Safe Exam System - Frontend

React-based frontend for the Safe Examination System.

## Setup

### Prerequisites
- Node.js 14+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create .env file (from .env.example):
```bash
cp .env.example .env
```

3. Update .env with API URL:
```
REACT_APP_API_URL=http://localhost:8000/api
```

4. Start the development server:
```bash
npm start
```

The app will open at `http://localhost:3000`

## Features

### For Examiners
- Login/Signup
- Create exams with multiple questions
- Add MCQ and subjective questions
- Generate unique exam links
- View student submissions
- Auto-calculate scores

### For Students
- Enter exam with basic details
- Auto-starting timer
- Question navigation
- Auto-save answers every 10 seconds
- Violation tracking and warnings
- Exam submission

### Security Features
- Tab switch detection (Visibility API)
- Copy-paste prevention
- Right-click context menu disable
- Fullscreen enforcement
- Auto-submit on excessive violations (3+)
- Violation logging to backend

## Components

**Auth**
- Login.jsx - User login
- Signup.jsx - User registration

**Examiner**
- Dashboard.jsx - Exam management
- CreateExam.jsx - Create exams with questions

**Student**
- ExamEntry.jsx - Student detail collection
- ExamInterface.jsx - Main exam interface
- Question.jsx - Question display and input
- Timer.jsx - Countdown timer
- SubmissionScreen.jsx - Results screen

**Common**
- Header.jsx - Navigation header
- Loading.jsx - Loading spinner

## Context

- **AuthContext** - User authentication state
- **ExamContext** - Current exam state and answers

## API Integration

Uses Axios with automatic token injection from localStorage:

```javascript
import { authAPI, examAPI, attemptAPI, violationAPI } from './services/api';
```

All authenticated requests automatically include JWT token in Authorization header.

## Build

```bash
npm run build
```

Creates optimized production build in `build/` directory.

## Development

```bash
npm start
```

Starts development server with hot reload.
