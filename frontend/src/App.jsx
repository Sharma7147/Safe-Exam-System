import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ExamProvider } from './context/ExamContext';
import Header from './components/Common/Header';
import Loading from './components/Common/Loading';

// Auth Components
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';

// Examiner Components
import Dashboard from './components/Examiner/Dashboard';
import ExamSubmissions from './components/Examiner/ExamSubmissions';

// Student Components
import ExamEntry from './components/Student/ExamEntry';
import ExamInterface from './components/Student/ExamInterface';
import SubmissionScreen from './components/Student/SubmissionScreen';
import ExamReview from './components/Student/ExamReview';

// Protected Route Component
function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, loading, isExaminer, isStudent } = useAuth();

  if (loading) {
    return <Loading />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (requiredRole === 'examiner' && !isExaminer) {
    return <Navigate to="/" />;
  }

  if (requiredRole === 'student' && !isStudent) {
    return <Navigate to="/" />;
  }

  return children;
}

// Home Page
function HomePage() {
  const { isAuthenticated, isExaminer } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={styles.homeContainer}>
      <div style={styles.heroSection}>
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={styles.heroContent}>
            <h1 className="animate-slide-up" style={styles.heroTitle}>
              Next-Gen <span style={{ color: 'var(--primary)' }}>Secure</span> Examination
            </h1>
            <p className="animate-slide-up" style={{ ...styles.heroSubtitle, animationDelay: '0.1s' }}>
              A premium, tamper-proof testing platform designed to ensure absolute integrity with real-time AI-based violation detection.
            </p>

            {isAuthenticated ? (
              <div className="animate-slide-up" style={{ animationDelay: '0.2s', marginTop: '2rem' }}>
                {isExaminer ? (
                  <button onClick={() => navigate('/dashboard')} className="btn btn-primary" style={styles.heroBtn}>
                    Go to Dashboard →
                  </button>
                ) : (
                  <div className="card glass" style={{ maxWidth: '400px', margin: '0 auto', textAlign: 'left', padding: '1.5rem' }}>
                    <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem' }}>Welcome Student!</h3>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>Please ask your examiner for the secure exam link to safely start your test.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="animate-slide-up" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem', animationDelay: '0.2s' }}>
                <button onClick={() => navigate('/signup')} className="btn btn-primary" style={styles.heroBtn}>
                  Get Started Free
                </button>
                <button onClick={() => navigate('/login')} className="btn btn-secondary" style={styles.heroBtnOutline}>
                  Sign In
                </button>
              </div>
            )}
          </div>
        </div>
        {/* Decorative Background Elements */}
        <div style={styles.blob1} />
        <div style={styles.blob2} />
      </div>

      {!isAuthenticated && (
        <div className="container" style={{ padding: '4rem 1.5rem' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Why Choose Safe Exam?</h2>
          <div className="grid">
            <div className="card" style={styles.featureCard}>
              <div style={styles.featureIcon}>👨‍🏫</div>
              <h3>For Examiners</h3>
              <ul style={styles.featureList}>
                <li>Intuitive Exam Builder</li>
                <li>Support for MCQ & Subjective</li>
                <li>Real-time Student Monitoring</li>
                <li>Comprehensive Analytics Dashboard</li>
              </ul>
            </div>

            <div className="card" style={styles.featureCard}>
              <div style={styles.featureIcon}>🛡️</div>
              <h3>Anti-Cheating Engine</h3>
              <ul style={styles.featureList}>
                <li>Tab & Window Switch Tracking</li>
                <li>Clipboard & Copy-Paste Blocks</li>
                <li>Context-Menu Disabling</li>
                <li>Strict Fullscreen Enforcement</li>
              </ul>
            </div>

            <div className="card" style={styles.featureCard}>
              <div style={styles.featureIcon}>⚡</div>
              <h3>Blazing Fast & Reliable</h3>
              <ul style={styles.featureList}>
                <li>Auto-saving Answer States</li>
                <li>Zero-latency Submission</li>
                <li>Premium Mobile-responsive UI</li>
                <li>Bank-grade Security</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  homeContainer: {
    minHeight: 'calc(100vh - 70px)',
    display: 'flex',
    flexDirection: 'column',
  },
  heroSection: {
    padding: '6rem 1rem',
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#fff',
    borderBottom: '1px solid var(--border)',
  },
  heroContent: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  heroTitle: {
    fontSize: '3.5rem',
    fontWeight: 800,
    letterSpacing: '-0.04em',
    lineHeight: 1.1,
    marginBottom: '1rem',
    opacity: 0,
  },
  heroSubtitle: {
    fontSize: '1.25rem',
    color: 'var(--text-muted)',
    maxWidth: '600px',
    margin: '0 auto',
    opacity: 0,
  },
  heroBtn: {
    padding: '1rem 2rem',
    fontSize: '1.1rem',
    borderRadius: '999px',
  },
  heroBtnOutline: {
    padding: '1rem 2rem',
    fontSize: '1.1rem',
    borderRadius: '999px',
    backgroundColor: 'transparent',
    color: 'var(--text-main)',
    border: '2px solid var(--border)',
  },
  blob1: {
    position: 'absolute',
    top: '-10%', right: '-5%',
    width: '400px', height: '400px',
    background: 'radial-gradient(circle, rgba(79,70,229,0.15) 0%, rgba(79,70,229,0) 70%)',
    borderRadius: '50%',
    zIndex: 1,
  },
  blob2: {
    position: 'absolute',
    bottom: '-10%', left: '-5%',
    width: '400px', height: '400px',
    background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, rgba(16,185,129,0) 70%)',
    borderRadius: '50%',
    zIndex: 1,
  },
  featureCard: {
    padding: '2.5rem 2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    borderTop: '4px solid var(--primary)',
  },
  featureIcon: {
    fontSize: '2.5rem',
    marginBottom: '1rem',
    background: 'var(--primary-light)',
    width: '64px', height: '64px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '16px',
  },
  featureList: {
    listStyle: 'none',
    padding: 0,
    margin: '1rem 0 0',
    color: 'var(--text-muted)',
    fontSize: '0.95rem',
    lineHeight: 2,
    width: '100%',
  }
};

function AppContent() {
  const { loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  return (
    <>
      <Header />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Student Routes */}
        <Route path="/exam/:examLink" element={<ExamEntry />} />
        <Route path="/exam-interface/:attemptId" element={<ExamInterface />} />
        <Route path="/exam-submitted/:attemptId" element={<SubmissionScreen />} />
        <Route path="/exam-review/:attemptId" element={<ExamReview />} />

        {/* Examiner Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requiredRole="examiner">
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/exam-submissions/:examId"
          element={
            <ProtectedRoute requiredRole="examiner">
              <ExamSubmissions />
            </ProtectedRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <ExamProvider>
          <AppContent />
        </ExamProvider>
      </AuthProvider>
    </Router>
  );
}

