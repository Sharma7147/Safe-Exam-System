import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { attemptAPI } from '../../services/api';
import Loading from '../Common/Loading';

export default function SubmissionScreen() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, [attemptId]);

  const fetchResults = async () => {
    try {
      const response = await attemptAPI.getAttempt(attemptId);
      setAttempt(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch results:', err);
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading message="Calculating results..." />;
  }

  return (
    <div className="container" style={styles.container}>
      <div
        className="card"
        style={{
          ...styles.card,
          borderLeft: `5px solid var(--success)`,
        }}
      >
        <h1 style={styles.title}>✓ Exam Submitted Successfully</h1>

        <div style={styles.resultsBox}>
          <div style={styles.resultItem}>
            <strong>Student Name:</strong> {attempt?.student_name}
          </div>
          <div style={styles.resultItem}>
            <strong>Email:</strong> {attempt?.student_email}
          </div>
          <div style={styles.resultItem}>
            <strong>Student ID:</strong> {attempt?.student_id}
          </div>

          <hr style={{ margin: '1.5rem 0', borderColor: '#ddd' }} />

          <div style={styles.scoreBox}>
            <div style={styles.scoreValue}>
              {attempt?.total_score ?? 0}
            </div>
            <div style={styles.scoreLabel}>
              Score {attempt?.total_score != null ? '(MCQ auto-graded)' : ''}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#777', marginTop: '0.25rem' }}>
              Subjective answers are graded by the examiner separately.
            </div>
          </div>

          <div style={styles.detailsGrid}>
            <div>
              <small style={{ color: '#666' }}>Violations</small>
              <div style={styles.detail}>{attempt?.violation_count || 0}</div>
            </div>
            <div>
              <small style={{ color: '#666' }}>Answers Saved</small>
              <div style={styles.detail}>{attempt?.answers?.length || 0}</div>
            </div>
          </div>

          <div style={styles.message}>
            <p>
              Thank you for taking the exam! Your submission has been recorded
              successfully.
            </p>
            <p style={{ fontSize: '0.9rem', color: '#666' }}>
              Submitted at:{' '}
              {attempt?.submitted_at
                ? new Date(attempt.submitted_at).toLocaleString()
                : '—'}
            </p>
          </div>
        </div>

        <div style={styles.actions}>
          <button
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={() => navigate(`/exam-review/${attemptId}`)}
          >
            📖 Review My Answers
          </button>
          <a href="/" className="btn btn-secondary" style={{ flex: 1, textAlign: 'center' }}>
            Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 'calc(100vh - 70px)',
    padding: '2rem 1rem',
    backgroundColor: 'var(--bg-main)',
  },
  card: {
    width: '100%',
    maxWidth: '540px',
    padding: '2.5rem',
    backgroundColor: 'var(--bg-card)',
    borderRadius: 'var(--radius-xl)',
    boxShadow: 'var(--shadow-lg)',
    border: '1px solid var(--border)',
    borderLeft: '6px solid var(--success)',
  },
  title: {
    textAlign: 'center',
    color: 'var(--success)',
    marginBottom: '2rem',
    fontSize: '1.75rem',
    fontWeight: 800,
  },
  resultsBox: {
    backgroundColor: 'var(--bg-main)',
    border: '1px solid var(--border)',
    padding: '1.5rem',
    borderRadius: 'var(--radius-lg)',
    marginBottom: '2rem',
  },
  resultItem: {
    marginBottom: '0.75rem',
    fontSize: '0.95rem',
    color: 'var(--text-main)',
    display: 'flex',
    justifyContent: 'space-between',
  },
  scoreBox: {
    textAlign: 'center',
    margin: '1.5rem 0',
    padding: '1.5rem',
    backgroundColor: 'var(--success-light)',
    border: '1px solid var(--success)',
    borderRadius: 'var(--radius-md)',
  },
  scoreValue: {
    fontSize: '3.5rem',
    fontWeight: 900,
    color: 'var(--success-hover)',
    lineHeight: 1,
  },
  scoreLabel: {
    color: 'var(--success-hover)',
    marginTop: '0.5rem',
    fontWeight: 700,
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
    marginTop: '1.5rem',
  },
  detail: {
    fontSize: '1.5rem',
    fontWeight: 800,
    color: 'var(--primary)',
  },
  message: {
    marginTop: '2rem',
    textAlign: 'center',
    color: 'var(--text-muted)',
    lineHeight: 1.6,
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    flexDirection: 'column',
  },
};
