import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { attemptAPI, violationAPI } from '../../services/api';
import ViolationDetector from '../../services/violationDetector';
import Timer from './Timer';
import Question from './Question';
import Loading from '../Common/Loading';

export default function ExamInterface() {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [violationCount, setViolationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [violationWarning, setViolationWarning] = useState(null);
  const [sessionError, setSessionError] = useState(false);

  // Bug 4 fix: use a ref to hold the ViolationDetector instance
  const violationDetectorRef = useRef(null);

  // Load exam data — Bug 18 fix: guard against missing session storage
  useEffect(() => {
    const examData = sessionStorage.getItem('examData');
    const questionsData = sessionStorage.getItem('questionsData');

    if (!examData || !questionsData) {
      // Session data missing (e.g., page refresh) — redirect home
      setSessionError(true);
      setLoading(false);
      return;
    }

    setExam(JSON.parse(examData));
    setQuestions(JSON.parse(questionsData));
    setLoading(false);

    // Request fullscreen
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.log('Fullscreen request failed:', err);
      });
    }
  }, []);

  // Bug 5+13 fix: wrap handleSubmitExam in useCallback so Timer's onTimeup is stable
  // Bug 5 fix: accept a `force` flag to bypass confirmation on auto-submit
  const handleSubmitExam = useCallback(
    async (force = false) => {
      if (!force && !window.confirm('Are you sure you want to submit the exam?')) {
        return;
      }

      try {
        // Submit all answers that have content
        for (const q of questions) {
          if (answers[q.id] !== undefined) {
            await attemptAPI.submitAnswer(attemptId, {
              question_id: q.id,
              answer_text: answers[q.id],
            });
          }
        }

        // Submit exam
        await attemptAPI.submitExam(attemptId);
        setSubmitted(true);

        // Exit fullscreen
        if (document.exitFullscreen && document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }

        // Navigate to results
        setTimeout(() => {
          sessionStorage.removeItem('attemptId');
          sessionStorage.removeItem('examData');
          sessionStorage.removeItem('questionsData');
          navigate(`/exam-submitted/${attemptId}`);
        }, 2000);
      } catch (err) {
        console.error('Failed to submit exam:', err);
      }
    },
    [answers, attemptId, navigate, questions]
  );

  // Bug 4 fix: initialize ViolationDetector with ref + clean up on unmount
  useEffect(() => {
    if (loading || sessionError) return;

    violationDetectorRef.current = new ViolationDetector(handleViolation);
    violationDetectorRef.current.initialize();

    return () => {
      if (violationDetectorRef.current) {
        violationDetectorRef.current.destroy();
        violationDetectorRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, sessionError]);
  // Note: handleViolation is intentionally excluded — it's defined below and must
  // reference the latest `handleSubmitExam`, so we re-create the detector when loading ends.

  const handleViolation = async (violationType) => {
    try {
      const response = await violationAPI.logViolation(attemptId, {
        violation_type: violationType,
      });

      setViolationCount(response.data.violation_count);

      // Show warning
      setViolationWarning({
        count: response.data.violation_count,
        max: response.data.max_violations,
        type: violationType,
      });

      // Clear warning after 3 seconds
      setTimeout(() => setViolationWarning(null), 3000);

      // Bug 5 fix: force auto-submit (bypass confirmation dialog)
      if (response.data.should_auto_submit) {
        handleSubmitExam(true);
      }
    } catch (err) {
      console.error('Failed to log violation:', err);
    }
  };

  // Bug 6 fix: define currentQuestion above the auto-save effect
  const currentQuestion = questions[currentQuestionIdx];

  // Auto-save answer every 10 seconds
  useEffect(() => {
    if (!currentQuestion) return;

    const autoSaveTimer = setTimeout(async () => {
      try {
        await attemptAPI.submitAnswer(attemptId, {
          question_id: currentQuestion.id,
          answer_text: answers[currentQuestion.id] || '',
        });
      } catch (err) {
        console.error('Auto-save failed:', err);
      }
    }, 10000);

    return () => clearTimeout(autoSaveTimer);
    // Bug 6 fix: include currentQuestion in deps so closure is fresh
  }, [answers, currentQuestion, attemptId]);

  const nextQuestion = () => {
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx(currentQuestionIdx - 1);
    }
  };

  const handleAnswerChange = (answerText) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: answerText,
    }));
  };

  const saveAnswer = async () => {
    if (!currentQuestion) return;

    try {
      await attemptAPI.submitAnswer(attemptId, {
        question_id: currentQuestion.id,
        answer_text: answers[currentQuestion.id] || '',
      });
    } catch (err) {
      console.error('Failed to save answer:', err);
    }
  };

  if (loading) {
    return <Loading message="Loading exam..." />;
  }

  // Bug 18 fix: show error if session data is missing
  if (sessionError) {
    return (
      <div style={styles.container}>
        <div style={styles.successMessage}>
          <h2>⚠️ Session Expired</h2>
          <p>Your session data is missing. This can happen if you refreshed the page.</p>
          <button
            className="btn btn-primary"
            style={{ marginTop: '1rem' }}
            onClick={() => navigate('/')}
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div style={styles.container}>
        <div style={styles.successMessage}>
          <h2>✓ Exam Submitted Successfully</h2>
          <p>Redirecting to results...</p>
        </div>
      </div>
    );
  }

  const progressPercent = questions.length > 0
    ? ((currentQuestionIdx + 1) / questions.length) * 100
    : 0;
  const answerCount = Object.keys(answers).filter(
    (key) => answers[key] && answers[key].trim() !== ''
  ).length;

  return (
    <div style={styles.container}>
      {/* Sticky Header with Timer & Violations */}
      <div className="glass" style={styles.header}>
        <div className="container flex-between" style={styles.headerInner}>
          <div style={styles.headerLeft}>
            <h2 style={styles.examTitle}>{exam?.title}</h2>
            <div style={styles.progressText}>
              Question {currentQuestionIdx + 1} of {questions.length} • Answered: {answerCount}
            </div>
          </div>
          <div style={styles.headerRight}>
            <div style={styles.violationInfo}>
              <span style={{ fontSize: '1.1rem' }}>⚠️</span> 
              <span style={styles.violationText}>Violations: {violationCount}/3</span>
            </div>
            {/* Bug 13 fix: handleSubmitExam is now stable via useCallback */}
            <div style={styles.timerBadge}>
              <Timer durationMinutes={exam?.duration} onTimeup={() => handleSubmitExam(true)} />
            </div>
          </div>
        </div>
      </div>

      {/* Violation Warning Overlay (Top Center) */}
      {violationWarning && (
        <div style={styles.violationAlertWrap}>
          <div className="alert alert-danger animate-slide-up" style={styles.violationAlert}>
            <strong>⚠️ Violation Detected:</strong> {violationWarning.type}
            <span style={{ marginLeft: '0.5rem', opacity: 0.8 }}>(Count: {violationWarning.count}/{violationWarning.max})</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="container" style={styles.mainContent}>
        {/* Progress Bar */}
        <div style={styles.progressBarWrap}>
          <div className="progress-bar" style={styles.progressBar}>
            <div
              className="progress-fill"
              style={{ width: `${progressPercent}%`, backgroundColor: 'var(--primary)' }}
            />
          </div>
        </div>

        {/* Question Area */}
        <div className="card" style={styles.questionCard}>
          {currentQuestion && (
            <Question
              question={currentQuestion}
              answer={answers[currentQuestion.id] || ''}
              onAnswerChange={handleAnswerChange}
              questionNumber={currentQuestionIdx + 1}
              totalQuestions={questions.length}
            />
          )}
        </div>

        {/* Action Buttons */}
        <div style={styles.navigation}>
          <button
            onClick={prevQuestion}
            disabled={currentQuestionIdx === 0}
            className="btn btn-secondary"
            style={styles.navBtn}
          >
            ← Previous
          </button>

          {currentQuestionIdx === questions.length - 1 ? (
            <button
              onClick={() => handleSubmitExam(false)}
              className="btn btn-success"
              style={{ ...styles.navBtn, padding: '0.75rem 2rem' }}
            >
              Submit Final Exam ✓
            </button>
          ) : (
            <button
              onClick={nextQuestion}
              className="btn btn-primary"
              style={styles.navBtn}
            >
              Next Question →
            </button>
          )}
        </div>

        {/* Question Navigator Grid */}
        <div className="card" style={styles.questionNavCard}>
          <h4 style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between' }}>
            <span>Question Map</span>
            <button 
              onClick={() => handleSubmitExam(false)}
              className="btn btn-danger"
              style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
            >
              Finish Early
            </button>
          </h4>
          <div className="question-nav">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                className={`question-nav-btn ${
                  idx === currentQuestionIdx ? 'active' : ''
                } ${answers[q.id] ? 'answered' : ''}`}
                onClick={() => setCurrentQuestionIdx(idx)}
              >
                {idx + 1}
              </button>
            ))}
          </div>
          <div style={styles.navLegend}>
            <span style={styles.legendItem}><span style={{...styles.legendDot, background: 'var(--success)'}}></span> Answered</span>
            <span style={styles.legendItem}><span style={{...styles.legendDot, background: 'var(--primary)'}}></span> Current</span>
            <span style={styles.legendItem}><span style={{...styles.legendDot, background: '#fff', border: '1px solid var(--border)'}}></span> Unanswered</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: 'var(--bg-main)',
    paddingBottom: '3rem',
  },
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    padding: '1rem 0',
    borderBottom: '1px solid var(--border)',
    boxShadow: 'var(--shadow-sm)',
  },
  headerInner: {
    gap: '1rem',
    flexWrap: 'wrap',
  },
  headerLeft: {
    flex: 1,
  },
  examTitle: {
    margin: 0,
    fontSize: '1.25rem',
    color: 'var(--text-main)',
  },
  progressText: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    marginTop: '0.25rem',
    fontWeight: 500,
  },
  headerRight: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  violationInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.4rem 1rem',
    backgroundColor: 'var(--danger-light)',
    border: '1px solid var(--danger)',
    borderRadius: '999px',
    color: 'var(--danger-hover)',
    fontWeight: 700,
    boxShadow: 'var(--shadow-sm)',
  },
  violationText: {
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  timerBadge: {
    backgroundColor: '#fff',
    border: '2px solid var(--primary)',
    borderRadius: '999px',
    padding: '0.4rem 1.25rem',
    color: 'var(--primary)',
    fontWeight: 800,
    fontSize: '1.1rem',
    boxShadow: '0 0 10px rgba(79, 70, 229, 0.2)',
  },
  violationAlertWrap: {
    position: 'fixed',
    top: '80px',
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 200,
    width: '90%',
    maxWidth: '500px',
  },
  violationAlert: {
    marginBottom: 0,
    boxShadow: 'var(--shadow-lg)',
    backgroundColor: '#991b1b',
    color: '#fff',
    borderColor: '#7f1d1d',
  },
  mainContent: {
    paddingTop: '2rem',
    maxWidth: '900px',
  },
  progressBarWrap: {
    marginBottom: '1.5rem',
  },
  progressBar: {
    height: '6px',
    backgroundColor: '#e2e8f0',
  },
  questionCard: {
    padding: '2.5rem',
    minHeight: '300px',
  },
  navigation: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    margin: '2rem 0',
  },
  navBtn: {
    padding: '0.75rem 1.5rem',
    fontSize: '1rem',
    minWidth: '120px',
  },
  questionNavCard: {
    marginTop: '2rem',
  },
  navLegend: {
    display: 'flex',
    gap: '1.5rem',
    marginTop: '1.5rem',
    paddingTop: '1rem',
    borderTop: '1px solid var(--border)',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    justifyContent: 'center',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  },
  legendDot: {
    width: '12px',
    height: '12px',
    borderRadius: '3px',
    display: 'inline-block',
  },
  successMessage: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    textAlign: 'center',
    color: 'var(--success)',
    backgroundColor: 'var(--bg-main)',
  },
};
