import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { attemptAPI } from '../../services/api';
import Loading from '../Common/Loading';

/* ─────────────────────────── helpers ─────────────────────────── */

function scoreColor(score, total) {
  if (!total) return '#888';
  const pct = (score / total) * 100;
  if (pct >= 70) return '#2e7d32';
  if (pct >= 40) return '#f57c00';
  return '#c62828';
}

function scoreBg(score, total) {
  if (!total) return '#f5f5f5';
  const pct = (score / total) * 100;
  if (pct >= 70) return '#e8f5e9';
  if (pct >= 40) return '#fff3e0';
  return '#ffebee';
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString();
}

/* ─────────────────────── Detail Modal ────────────────────────── */

function AnswerDetailModal({ attempt, totalMarks, onClose }) {
  if (!attempt) return null;

  const score = attempt.total_score ?? 0;
  const pct = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;

  return (
    <div style={modalStyles.overlay} onClick={onClose}>
      <div
        style={modalStyles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            ...modalStyles.header,
            background: `linear-gradient(135deg, ${scoreColor(score, totalMarks)}, #1a237e)`,
          }}
        >
          <div>
            <h2 style={{ margin: 0, color: '#fff', fontSize: '1.3rem' }}>
              {attempt.student_name}
            </h2>
            <p style={{ margin: '0.25rem 0 0', color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>
              {attempt.student_email} &nbsp;|&nbsp; ID: {attempt.student_id}
            </p>
          </div>

          <div style={modalStyles.scoreChip}>
            <div style={{ fontSize: '1.8rem', fontWeight: 900, lineHeight: 1 }}>
              {score}
              <span style={{ fontSize: '1rem', fontWeight: 400 }}>/{totalMarks}</span>
            </div>
            <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>{pct}%</div>
          </div>

          <button style={modalStyles.closeBtn} onClick={onClose} title="Close">✕</button>
        </div>

        {/* Meta row */}
        <div style={modalStyles.metaRow}>
          <span>🕐 Submitted: {formatDate(attempt.submitted_at)}</span>
          <span>⚠️ Violations: {attempt.violation_count}</span>
        </div>

        {/* Questions */}
        <div style={modalStyles.body}>
          {attempt.answers.map((ans, idx) => (
            <QuestionCard key={ans.question_id} ans={ans} idx={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}

function QuestionCard({ ans, idx }) {
  const isMCQ = ans.question_type === 'mcq';
  const notAnswered = !ans.answer_text;

  return (
    <div style={qStyles.card}>
      {/* Question header */}
      <div style={qStyles.header}>
        <span style={qStyles.number}>Q{idx + 1}</span>
        <span style={qStyles.type}>{isMCQ ? 'MCQ' : 'Subjective'}</span>
        <span style={qStyles.marks}>{ans.marks} mark{ans.marks !== 1 ? 's' : ''}</span>
        {isMCQ && !notAnswered && (
          <span
            style={{
              ...qStyles.badge,
              background: ans.is_correct ? '#e8f5e9' : '#ffebee',
              color: ans.is_correct ? '#2e7d32' : '#c62828',
            }}
          >
            {ans.is_correct ? `✓ +${ans.score_obtained}` : '✗ 0'}
          </span>
        )}
        {notAnswered && <span style={{ ...qStyles.badge, background: '#f5f5f5', color: '#999' }}>No answer</span>}
        {!isMCQ && !notAnswered && (
          <span style={{ ...qStyles.badge, background: '#e3f2fd', color: '#1565c0' }}>
            Pending grading
          </span>
        )}
      </div>

      {/* Question text */}
      <p style={qStyles.text}>{ans.question_text}</p>

      {/* MCQ options */}
      {isMCQ && ans.options && (
        <div style={qStyles.options}>
          {Object.entries(ans.options).map(([key, val]) => {
            const isCorrect = key === ans.correct_answer;
            const isStudentPick = key === ans.answer_text;
            let bg = '#fafafa';
            let border = '#e0e0e0';
            let color = '#333';
            let icon = null;

            if (isCorrect && isStudentPick) {
              bg = '#e8f5e9'; border = '#2e7d32'; color = '#2e7d32';
              icon = '✓';
            } else if (isCorrect) {
              bg = '#e8f5e9'; border = '#2e7d32'; color = '#2e7d32';
              icon = '✓ (correct)';
            } else if (isStudentPick) {
              bg = '#ffebee'; border = '#c62828'; color = '#c62828';
              icon = '✗';
            }

            return (
              <div
                key={key}
                style={{
                  ...qStyles.option,
                  background: bg,
                  border: `1.5px solid ${border}`,
                  color,
                }}
              >
                <strong>{key}.</strong>&nbsp;{val}
                {icon && <span style={{ marginLeft: 'auto', fontWeight: 700 }}>{icon}</span>}
              </div>
            );
          })}
        </div>
      )}

      {/* Subjective answer */}
      {!isMCQ && (
        <div style={qStyles.subjectiveBox}>
          {notAnswered
            ? <em style={{ color: '#999' }}>Student did not answer this question.</em>
            : ans.answer_text
          }
        </div>
      )}
    </div>
  );
}

/* ─────────────────────── Main Component ──────────────────────── */

export default function ExamSubmissions() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);       // { exam, attempts }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [filter, setFilter] = useState('all');  // 'all' | 'submitted' | 'ongoing'

  useEffect(() => {
    fetchSubmissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId]);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const res = await attemptAPI.getExamAttempts(examId);
      setData(res.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load submissions');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading message="Loading submissions…" />;

  if (error) {
    return (
      <div style={styles.centerPage}>
        <div style={styles.errorCard}>
          <h2 style={{ color: '#c62828' }}>⚠️ {error}</h2>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const { exam, attempts } = data;
  const totalMarks = exam.total_marks;

  /* Filter */
  const filtered = attempts.filter((a) => {
    if (filter === 'submitted') return a.is_submitted;
    if (filter === 'ongoing') return !a.is_submitted;
    return true;
  });

  /* Stats */
  const submitted = attempts.filter((a) => a.is_submitted);
  const scores = submitted.map((a) => a.total_score ?? 0);
  const avgScore = scores.length
    ? (scores.reduce((s, v) => s + v, 0) / scores.length).toFixed(1)
    : '—';
  const highScore = scores.length ? Math.max(...scores) : '—';

  return (
    <div style={styles.page}>
      {/* ── Page Header ── */}
      <div style={styles.pageHeader}>
        <div style={styles.headerInner}>
          <button
            style={styles.backBtn}
            onClick={() => navigate('/dashboard')}
          >
            ← Dashboard
          </button>

          <div>
            <h1 style={styles.pageTitle}>📋 {exam.title}</h1>
            <p style={styles.pageSubtitle}>
              {exam.description || 'Student Submissions'} &nbsp;·&nbsp;
              {exam.total_questions} questions &nbsp;·&nbsp;
              {totalMarks} marks &nbsp;·&nbsp;
              {exam.duration} min
            </p>
          </div>
        </div>
      </div>

      <div style={styles.content}>
        {/* ── Stats Cards ── */}
        <div style={styles.statsRow}>
          <StatCard label="Total Attempts" value={attempts.length} icon="👥" color="#1565c0" />
          <StatCard label="Submitted" value={submitted.length} icon="✅" color="#2e7d32" />
          <StatCard label="Avg Score" value={avgScore === '—' ? avgScore : `${avgScore}/${totalMarks}`} icon="📊" color="#6a1b9a" />
          <StatCard label="High Score" value={highScore === '—' ? highScore : `${highScore}/${totalMarks}`} icon="🏆" color="#e65100" />
        </div>

        {/* ── Filter Tabs + Refresh ── */}
        <div style={styles.toolbar}>
          <div style={styles.tabs}>
            {['all', 'submitted', 'ongoing'].map((f) => (
              <button
                key={f}
                style={{
                  ...styles.tab,
                  ...(filter === f ? styles.tabActive : {}),
                }}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? `All (${attempts.length})` : f === 'submitted' ? `Submitted (${submitted.length})` : `Ongoing (${attempts.length - submitted.length})`}
              </button>
            ))}
          </div>
          <button className="btn btn-secondary" onClick={fetchSubmissions} style={{ fontSize: '0.85rem' }}>
            ↻ Refresh
          </button>
        </div>

        {/* ── Submissions Table ── */}
        {filtered.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={{ fontSize: '3rem', margin: 0 }}>📭</p>
            <p style={{ color: '#666', marginTop: '0.5rem' }}>No submissions yet.</p>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>Student Name</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Student ID</th>
                  <th style={styles.th}>Score</th>
                  <th style={styles.th}>Violations</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Submitted At</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((attempt, idx) => {
                  const score = attempt.total_score ?? 0;
                  return (
                    <tr key={attempt.id} style={styles.tr}>
                      <td style={styles.td}>{idx + 1}</td>
                      <td style={{ ...styles.td, fontWeight: 600 }}>{attempt.student_name || '—'}</td>
                      <td style={{ ...styles.td, color: '#555', fontSize: '0.9rem' }}>{attempt.student_email}</td>
                      <td style={styles.td}>{attempt.student_id || '—'}</td>
                      <td style={styles.td}>
                        {attempt.is_submitted ? (
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '0.25rem 0.75rem',
                              borderRadius: '999px',
                              fontWeight: 700,
                              fontSize: '0.875rem',
                              background: scoreBg(score, totalMarks),
                              color: scoreColor(score, totalMarks),
                            }}
                          >
                            {score} / {totalMarks}
                          </span>
                        ) : (
                          <span style={{ color: '#999', fontSize: '0.85rem' }}>In progress</span>
                        )}
                      </td>
                      <td style={{ ...styles.td, textAlign: 'center' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '0.2rem 0.6rem',
                            borderRadius: '999px',
                            background: attempt.violation_count > 0 ? '#ffebee' : '#f1f8e9',
                            color: attempt.violation_count > 0 ? '#c62828' : '#558b2f',
                            fontWeight: 600,
                            fontSize: '0.85rem',
                          }}
                        >
                          {attempt.violation_count}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.statusBadge,
                            background: attempt.is_submitted ? '#e8f5e9' : '#e3f2fd',
                            color: attempt.is_submitted ? '#2e7d32' : '#1565c0',
                          }}
                        >
                          {attempt.is_submitted ? '✓ Submitted' : '⟳ Ongoing'}
                        </span>
                      </td>
                      <td style={{ ...styles.td, fontSize: '0.85rem', color: '#555' }}>
                        {formatDate(attempt.submitted_at)}
                      </td>
                      <td style={styles.td}>
                        <button
                          style={styles.viewBtn}
                          onClick={() => setSelectedAttempt(attempt)}
                          title="View responses"
                        >
                          👁 View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Detail Modal ── */}
      {selectedAttempt && (
        <AnswerDetailModal
          attempt={selectedAttempt}
          totalMarks={totalMarks}
          onClose={() => setSelectedAttempt(null)}
        />
      )}
    </div>
  );
}

/* ─────────────────────── Stat Card ───────────────────────────── */

function StatCard({ label, value, icon, color }) {
  return (
    <div style={{ ...styles.statCard, borderTop: `4px solid ${color}` }}>
      <div style={{ fontSize: '1.8rem' }}>{icon}</div>
      <div style={{ ...styles.statValue, color }}>{value}</div>
      <div style={styles.statLabel}>{label}</div>
    </div>
  );
}

/* ─────────────────────── Styles ──────────────────────────────── */

const styles = {
  page: { minHeight: '100vh', backgroundColor: '#f4f6f9' },
  centerPage: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' },
  errorCard: { textAlign: 'center', padding: '2rem' },

  pageHeader: {
    background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)',
    color: '#fff',
    padding: '2rem',
    boxShadow: 'var(--shadow-md)',
  },
  headerInner: { maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '1.5rem' },
  backBtn: {
    background: 'rgba(255,255,255,0.15)',
    border: '1px solid rgba(255,255,255,0.3)',
    color: '#fff',
    borderRadius: '999px',
    padding: '0.6rem 1.25rem',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    fontSize: '0.875rem',
    fontWeight: 600,
    transition: 'background 0.2s',
  },
  pageTitle: { margin: 0, fontSize: '1.75rem', fontWeight: 800 },
  pageSubtitle: { margin: '0.25rem 0 0', opacity: 0.85, fontSize: '0.95rem' },

  content: { maxWidth: '1200px', margin: '0 auto', padding: '2rem' },

  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  statCard: {
    background: '#fff',
    borderRadius: '10px',
    padding: '1.25rem',
    textAlign: 'center',
    boxShadow: '0 2px 6px rgba(0,0,0,0.07)',
  },
  statValue: { fontSize: '1.75rem', fontWeight: 800, margin: '0.25rem 0' },
  statLabel: { fontSize: '0.8rem', color: '#888', textTransform: 'uppercase', letterSpacing: '0.05em' },

  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
    flexWrap: 'wrap',
    gap: '0.75rem',
  },
  tabs: { display: 'flex', gap: '0.5rem' },
  tab: {
    padding: '0.4rem 1rem',
    border: '1.5px solid #d0d0d0',
    borderRadius: '999px',
    background: '#fff',
    cursor: 'pointer',
    fontSize: '0.85rem',
    color: '#555',
    transition: 'all 0.15s',
  },
  tabActive: {
    background: '#1a237e',
    borderColor: '#1a237e',
    color: '#fff',
    fontWeight: 600,
  },

  tableWrapper: {
    background: '#fff',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
    overflowX: 'auto',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f8f9fa' },
  th: {
    padding: '0.85rem 1rem',
    textAlign: 'left',
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#555',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    borderBottom: '2px solid #e8e8e8',
    whiteSpace: 'nowrap',
  },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '0.85rem 1rem', fontSize: '0.9rem', verticalAlign: 'middle' },
  statusBadge: {
    display: 'inline-block',
    padding: '0.2rem 0.6rem',
    borderRadius: '999px',
    fontWeight: 600,
    fontSize: '0.8rem',
  },
  viewBtn: {
    padding: '0.35rem 0.8rem',
    border: '1.5px solid #1a237e',
    borderRadius: '6px',
    background: '#fff',
    color: '#1a237e',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.8rem',
  },

  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
    background: '#fff',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
  },
};

/* Modal styles */
const modalStyles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.6)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
    padding: '1rem',
  },
  modal: {
    background: '#fff',
    borderRadius: '14px',
    width: '100%',
    maxWidth: '720px',
    maxHeight: '90vh',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  },
  header: {
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flexShrink: 0,
  },
  scoreChip: {
    marginLeft: 'auto',
    background: 'rgba(255,255,255,0.2)',
    borderRadius: '10px',
    padding: '0.5rem 1rem',
    textAlign: 'center',
    color: '#fff',
    minWidth: '80px',
  },
  closeBtn: {
    background: 'rgba(255,255,255,0.2)',
    border: 'none',
    color: '#fff',
    borderRadius: '50%',
    width: '32px',
    height: '32px',
    cursor: 'pointer',
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    display: 'flex',
    gap: '2rem',
    padding: '0.75rem 1.5rem',
    background: '#f8f9fa',
    borderBottom: '1px solid #e8e8e8',
    fontSize: '0.85rem',
    color: '#555',
    flexShrink: 0,
  },
  body: {
    padding: '1rem 1.5rem',
    overflowY: 'auto',
    flex: 1,
  },
};

/* Question card styles */
const qStyles = {
  card: {
    border: '1px solid #e8e8e8',
    borderRadius: '10px',
    padding: '1rem 1.25rem',
    marginBottom: '1rem',
    background: '#fafafa',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.5rem',
    flexWrap: 'wrap',
  },
  number: {
    background: '#1a237e',
    color: '#fff',
    borderRadius: '999px',
    padding: '0.1rem 0.6rem',
    fontSize: '0.78rem',
    fontWeight: 700,
  },
  type: {
    background: '#e3f2fd',
    color: '#1565c0',
    borderRadius: '999px',
    padding: '0.1rem 0.6rem',
    fontSize: '0.75rem',
    fontWeight: 600,
  },
  marks: {
    color: '#888',
    fontSize: '0.8rem',
  },
  badge: {
    borderRadius: '999px',
    padding: '0.1rem 0.7rem',
    fontSize: '0.8rem',
    fontWeight: 700,
    marginLeft: 'auto',
  },
  text: {
    margin: '0.5rem 0 0.75rem',
    fontWeight: 500,
    color: '#222',
    fontSize: '0.95rem',
    lineHeight: 1.5,
  },
  options: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  option: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.875rem',
  },
  subjectiveBox: {
    background: '#fff',
    border: '1px solid #e0e0e0',
    borderRadius: '6px',
    padding: '0.75rem 1rem',
    fontSize: '0.9rem',
    color: '#333',
    lineHeight: 1.6,
    whiteSpace: 'pre-wrap',
    minHeight: '60px',
  },
};
