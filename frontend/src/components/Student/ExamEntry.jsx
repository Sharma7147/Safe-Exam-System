import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examAPI, attemptAPI } from '../../services/api';
import Loading from '../Common/Loading';

export default function ExamEntry() {
  const { examLink } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    student_name: '',
    student_email: '',
    student_id: '',
  });
  // When student has already submitted this exam
  const [alreadySubmitted, setAlreadySubmitted] = useState(null); // { attempt_id }

  useEffect(() => {
    fetchExamDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examLink]);

  const fetchExamDetails = async () => {
    try {
      const response = await examAPI.getExamDetailsByLink(examLink);
      setExam(response.data);
      setError('');
    } catch (err) {
      setError('Exam not found or is not active');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Reset the "already submitted" banner when email changes
    if (name === 'student_email') setAlreadySubmitted(null);
  };

  const handleStartExam = async (e) => {
    e.preventDefault();
    setStarting(true);
    setError('');

    try {
      // ── Step 1: Check if this student has already submitted ──
      try {
        const checkRes = await attemptAPI.findAttempt(examLink, formData.student_email);
        if (checkRes.data.is_submitted) {
          // Show inline banner instead of navigating immediately
          setAlreadySubmitted({ attempt_id: checkRes.data.attempt_id });
          setStarting(false);
          return;
        }
      } catch (checkErr) {
        // 404 = no existing submission → safe to proceed
        if (checkErr.response?.status !== 404) {
          throw checkErr;
        }
      }

      // ── Step 2: Start a new attempt ──
      const response = await attemptAPI.startExam({
        exam_link: examLink,
        ...formData,
      });

      sessionStorage.setItem('attemptId', response.data.attempt_id);
      sessionStorage.setItem('examData', JSON.stringify(response.data.exam));
      sessionStorage.setItem('questionsData', JSON.stringify(response.data.questions));

      navigate(`/exam-interface/${response.data.attempt_id}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to start exam. Please try again.');
    } finally {
      setStarting(false);
    }
  };

  if (loading) return <Loading message="Loading exam…" />;

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        {/* ── Error banner ── */}
        {error && <div style={styles.alertDanger}>{error}</div>}

        {/* ── Already-submitted banner ── */}
        {alreadySubmitted && (
          <div style={styles.submittedBanner}>
            <div style={styles.submittedIcon}>📋</div>
            <div>
              <strong>You've already submitted this exam.</strong>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem', opacity: 0.9 }}>
                You can review your answers and see where you went right or wrong.
              </p>
            </div>
            <button
              style={styles.reviewBtn}
              onClick={() => navigate(`/exam-review/${alreadySubmitted.attempt_id}`)}
            >
              📖 View My Results →
            </button>
          </div>
        )}

        {exam && (
          <>
            {/* ── Exam header ── */}
            <div style={styles.examHeader}>
              <h1 style={styles.examTitle}>{exam.title}</h1>
              {exam.description && (
                <p style={styles.examDesc}>{exam.description}</p>
              )}
              <div style={styles.examMeta}>
                <span style={styles.metaChip}>⏱ {exam.duration} minutes</span>
                <span style={styles.metaChip}>🔒 Anti-cheat enabled</span>
              </div>
            </div>

            {/* ── Info box ── */}
            <div style={styles.infoBox}>
              <strong>⚠️ Before you begin:</strong>
              <ul style={styles.infoList}>
                <li>Switching tabs or windows will be logged as a violation</li>
                <li>Copy, cut, and paste are disabled</li>
                <li>Right-clicking is disabled</li>
                <li>The exam runs in fullscreen mode</li>
                <li>3 violations trigger automatic submission</li>
              </ul>
            </div>

            {/* ── Entry form ── */}
            {!alreadySubmitted && (
              <form onSubmit={handleStartExam} style={styles.form}>
                <h2 style={styles.formTitle}>Enter Your Details</h2>

                <div style={styles.formGroup}>
                  <label style={styles.label} htmlFor="student_name">Full Name *</label>
                  <input
                    style={styles.input}
                    type="text"
                    id="student_name"
                    name="student_name"
                    value={formData.student_name}
                    onChange={handleChange}
                    required
                    placeholder="e.g. John Smith"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label} htmlFor="student_email">Email Address *</label>
                  <input
                    style={styles.input}
                    type="email"
                    id="student_email"
                    name="student_email"
                    value={formData.student_email}
                    onChange={handleChange}
                    required
                    placeholder="e.g. john@college.edu"
                  />
                  <small style={styles.hint}>
                    Use the same email if you want to retrieve your results later.
                  </small>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label} htmlFor="student_id">Student ID *</label>
                  <input
                    style={styles.input}
                    type="text"
                    id="student_id"
                    name="student_id"
                    value={formData.student_id}
                    onChange={handleChange}
                    required
                    placeholder="e.g. STU2024001"
                  />
                </div>

                <button
                  type="submit"
                  style={{
                    ...styles.startBtn,
                    opacity: starting ? 0.7 : 1,
                    cursor: starting ? 'not-allowed' : 'pointer',
                  }}
                  disabled={starting}
                >
                  {starting ? '⏳ Checking…' : '🚀 Start Exam'}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: 'calc(100vh - 70px)',
    backgroundColor: 'var(--bg-main)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '2rem 1rem',
  },
  card: {
    width: '100%',
    maxWidth: '540px',
    backgroundColor: 'var(--bg-card)',
    borderRadius: 'var(--radius-xl)',
    boxShadow: 'var(--shadow-xl)',
    overflow: 'hidden',
    border: '1px solid var(--border)',
  },

  // Banners
  alertDanger: {
    background: 'var(--danger-light)',
    color: 'var(--danger)',
    padding: '1rem 1.25rem',
    borderLeft: '4px solid var(--danger)',
    fontSize: '0.95rem',
    margin: '1rem 1.5rem',
    borderRadius: 'var(--radius-md)',
  },
  submittedBanner: {
    background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)',
    color: '#fff',
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
    flexWrap: 'wrap',
  },
  submittedIcon: { fontSize: '2.5rem', flexShrink: 0 },
  reviewBtn: {
    marginLeft: 'auto',
    padding: '0.75rem 1.25rem',
    background: '#fff',
    color: 'var(--primary)',
    border: 'none',
    borderRadius: '999px',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.9rem',
    whiteSpace: 'nowrap',
    boxShadow: 'var(--shadow-sm)',
    transition: 'transform 0.2s',
  },

  // Exam header
  examHeader: { padding: '2rem 2rem 0' },
  examTitle: { margin: '0 0 0.5rem', fontSize: '1.75rem', color: 'var(--text-main)', fontWeight: 800 },
  examDesc: { margin: '0 0 1rem', color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.5 },
  examMeta: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' },
  metaChip: {
    background: 'var(--primary-light)',
    color: 'var(--primary-hover)',
    borderRadius: '999px',
    padding: '0.25rem 0.75rem',
    fontSize: '0.85rem',
    fontWeight: 600,
  },

  // Info box
  infoBox: {
    margin: '1.5rem 2rem',
    padding: '1.25rem',
    background: 'var(--warning-light)',
    border: `1px solid var(--warning)`,
    borderRadius: 'var(--radius-md)',
    fontSize: '0.9rem',
    color: '#92400e', /* amber-900 */
    lineHeight: 1.6,
  },
  infoList: { margin: '0.5rem 0 0', paddingLeft: '1.25rem' },

  // Form
  form: { padding: '0 2rem 2rem' },
  formTitle: { fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '1.5rem', fontWeight: 700 },
  formGroup: { marginBottom: '1.25rem' },
  label: { display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' },
  input: {
    width: '100%',
    padding: '0.75rem 1rem',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.95rem',
    boxSizing: 'border-box',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  },
  hint: { display: 'block', marginTop: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)' },
  startBtn: {
    width: '100%',
    padding: '1rem',
    marginTop: '0.5rem',
    background: 'var(--primary)',
    color: '#fff',
    border: 'none',
    borderRadius: 'var(--radius-lg)',
    fontSize: '1.05rem',
    fontWeight: 700,
    letterSpacing: '0.03em',
    transition: 'opacity 0.2s, transform 0.2s, background-color 0.2s',
    boxShadow: 'var(--shadow-md)',
  },
};
