import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { attemptAPI } from '../../services/api';
import Loading from '../Common/Loading';

/* ─────────────────────────── Constants ───────────────────────── */

const STATUS = {
  correct:    { label: '✓ Correct',       color: '#2e7d32', bg: '#e8f5e9', border: '#4caf50' },
  wrong:      { label: '✗ Incorrect',     color: '#c62828', bg: '#ffebee', border: '#f44336' },
  pending:    { label: '⏳ Pending',       color: '#1565c0', bg: '#e3f2fd', border: '#42a5f5' },
  unanswered: { label: '— No Answer',     color: '#757575', bg: '#f5f5f5', border: '#bdbdbd' },
};

function getStatus(q) {
  if (!q.student_answer) return 'unanswered';
  if (q.question_type === 'mcq') return q.is_correct ? 'correct' : 'wrong';
  return 'pending'; // subjective
}

/* ─────────────────────── Score Circle (SVG) ──────────────────── */

function ScoreCircle({ score, total }) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const radius = 52;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (pct / 100) * circ;
  const color = pct >= 70 ? '#4caf50' : pct >= 40 ? '#ff9800' : '#f44336';

  return (
    <div style={{ position: 'relative', width: 130, height: 130 }}>
      <svg width="130" height="130" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="65" cy="65" r={radius} fill="none" stroke="#e0e0e0" strokeWidth="10" />
        <circle
          cx="65" cy="65" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: '1.6rem', fontWeight: 900, color, lineHeight: 1 }}>{pct}%</span>
        <span style={{ fontSize: '0.75rem', color: '#888', marginTop: '2px' }}>
          {score}/{total}
        </span>
      </div>
    </div>
  );
}

/* ──────────────────── MCQ Options Display ────────────────────── */

function MCQOptions({ options, correctAnswer, studentAnswer }) {
  if (!options) return null;

  return (
    <div style={qCard.optionsList}>
      {Object.entries(options).map(([key, text]) => {
        const isCorrect    = key === correctAnswer;
        const isPicked     = key === studentAnswer;
        const isWrongPick  = isPicked && !isCorrect;

        let bg     = '#fafafa';
        let border = '#e0e0e0';
        let color  = '#333';
        let badge  = null;

        if (isCorrect && isPicked) {
          bg = '#e8f5e9'; border = '#4caf50'; color = '#2e7d32';
          badge = <span style={{ ...qCard.optionBadge, background: '#4caf50', color: '#fff' }}>✓ Your answer</span>;
        } else if (isCorrect) {
          bg = '#e8f5e9'; border = '#4caf50'; color = '#2e7d32';
          badge = <span style={{ ...qCard.optionBadge, background: '#4caf50', color: '#fff' }}>✓ Correct</span>;
        } else if (isWrongPick) {
          bg = '#ffebee'; border = '#f44336'; color = '#c62828';
          badge = <span style={{ ...qCard.optionBadge, background: '#f44336', color: '#fff' }}>✗ Your answer</span>;
        }

        return (
          <div key={key} style={{ ...qCard.option, background: bg, border: `1.5px solid ${border}`, color }}>
            <span style={qCard.optionKey}>{key}</span>
            <span style={{ flex: 1 }}>{text}</span>
            {badge}
          </div>
        );
      })}
    </div>
  );
}

/* ──────────────────── Single Question Card ───────────────────── */

function QuestionCard({ q, index }) {
  const statusKey = getStatus(q);
  const s = STATUS[statusKey];
  const isMCQ = q.question_type === 'mcq';

  return (
    <div style={{ ...qCard.wrap, borderLeft: `4px solid ${s.border}` }}>
      {/* Header row */}
      <div style={qCard.header}>
        <div style={qCard.meta}>
          <span style={{ ...qCard.qNum, background: s.border }}>{index + 1}</span>
          <span style={{ ...qCard.typeChip, background: isMCQ ? '#e8eaf6' : '#f3e5f5', color: isMCQ ? '#3949ab' : '#7b1fa2' }}>
            {isMCQ ? 'MCQ' : 'Subjective'}
          </span>
          <span style={qCard.marksText}>{q.marks} mark{q.marks !== 1 ? 's' : ''}</span>
        </div>

        <div style={{ ...qCard.statusBadge, background: s.bg, color: s.color }}>
          {s.label}
          {statusKey !== 'pending' && statusKey !== 'unanswered' && (
            <span style={{ marginLeft: '0.4rem', fontWeight: 800 }}>
              {q.is_correct ? `+${q.marks}` : '0'}/{q.marks}
            </span>
          )}
        </div>
      </div>

      {/* Question text */}
      <p style={qCard.text}>{q.question_text}</p>

      {/* MCQ options */}
      {isMCQ && (
        <MCQOptions
          options={q.options}
          correctAnswer={q.correct_answer}
          studentAnswer={q.student_answer}
        />
      )}

      {/* Unanswered MCQ info */}
      {isMCQ && !q.student_answer && q.correct_answer && (
        <div style={qCard.missedNote}>
          💡 Correct answer was: <strong>{q.correct_answer}</strong> — {q.options?.[q.correct_answer]}
        </div>
      )}

      {/* Subjective answer */}
      {!isMCQ && (
        <div>
          {q.student_answer ? (
            <>
              <p style={qCard.subLabel}>Your answer:</p>
              <div style={qCard.subAnswer}>{q.student_answer}</div>
              <p style={qCard.pendingNote}>
                ⏳ Subjective answers are graded manually by your examiner. Check back later for your marks on this question.
              </p>
            </>
          ) : (
            <div style={qCard.noAnswerBox}>You did not provide an answer for this question.</div>
          )}
        </div>
      )}
    </div>
  );
}

/* ──────────────────── Main ExamReview Page ───────────────────── */

export default function ExamReview() {
  const { attemptId } = useParams();
  const navigate      = useNavigate();

  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [filter,  setFilter]  = useState('all');

  useEffect(() => {
    (async () => {
      try {
        const res = await attemptAPI.getAttemptResult(attemptId);
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load your results.');
      } finally {
        setLoading(false);
      }
    })();
  }, [attemptId]);

  if (loading) return <Loading message="Loading your results…" />;

  if (error) {
    return (
      <div style={pg.center}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '1.1rem', color: '#c62828' }}>⚠️ {error}</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>Go Home</button>
        </div>
      </div>
    );
  }

  const { exam, questions, total_score, violation_count, submitted_at,
          student_name, student_email, student_id } = data;
  const totalMarks = exam.total_marks;
  const pct = totalMarks > 0 ? Math.round((total_score / totalMarks) * 100) : 0;

  // Compute per-status counts
  const counts = { correct: 0, wrong: 0, pending: 0, unanswered: 0 };
  questions.forEach((q) => { counts[getStatus(q)]++; });

  // Filter
  const visible = filter === 'all' ? questions : questions.filter((q) => getStatus(q) === filter);

  // Performance message
  let perfMsg, perfColor;
  if (pct >= 80)      { perfMsg = '🎉 Excellent work!';           perfColor = '#2e7d32'; }
  else if (pct >= 60) { perfMsg = '👍 Good job!';                 perfColor = '#1565c0'; }
  else if (pct >= 40) { perfMsg = '📚 Keep practising!';          perfColor = '#e65100'; }
  else                { perfMsg = '💪 Don\'t give up — review and try harder next time!'; perfColor = '#c62828'; }

  return (
    <div style={pg.page}>

      {/* ── Hero header ── */}
      <div style={pg.hero}>
        <div style={pg.heroInner}>
          <div>
            <h1 style={pg.heroTitle}>{exam.title}</h1>
            <p style={pg.heroSub}>
              {student_name} &nbsp;·&nbsp; {student_email} &nbsp;·&nbsp; ID: {student_id}
            </p>
            <p style={pg.heroSub}>
              Submitted: {submitted_at ? new Date(submitted_at).toLocaleString() : '—'}
              &nbsp;·&nbsp; Violations: {violation_count}
            </p>

            <p style={{ ...pg.perfMsg, color: perfColor }}>{perfMsg}</p>
          </div>

          <ScoreCircle score={total_score ?? 0} total={totalMarks} />
        </div>
      </div>

      {/* ── Stats row ── */}
      <div style={pg.statsRow}>
        {[
          { key: 'correct',    label: 'Correct',    icon: '✓', color: '#2e7d32', bg: '#e8f5e9' },
          { key: 'wrong',      label: 'Incorrect',  icon: '✗', color: '#c62828', bg: '#ffebee' },
          { key: 'pending',    label: 'Pending',     icon: '⏳', color: '#1565c0', bg: '#e3f2fd' },
          { key: 'unanswered', label: 'Unanswered', icon: '—', color: '#757575', bg: '#f5f5f5' },
        ].map(({ key, label, icon, color, bg }) => (
          <button
            key={key}
            style={{
              ...pg.statCard,
              background: filter === key ? bg : '#fff',
              border: `2px solid ${filter === key ? color : '#e8e8e8'}`,
              cursor: 'pointer',
            }}
            onClick={() => setFilter(filter === key ? 'all' : key)}
            title={`Filter: ${label}`}
          >
            <span style={{ fontSize: '1.5rem' }}>{icon}</span>
            <span style={{ ...pg.statNum, color }}>{counts[key]}</span>
            <span style={pg.statLabel}>{label}</span>
          </button>
        ))}
      </div>

      {/* ── Filter bar ── */}
      <div style={pg.filterBar}>
        <span style={{ color: '#666', fontSize: '0.875rem' }}>
          Showing <strong>{visible.length}</strong> of <strong>{questions.length}</strong> question{questions.length !== 1 ? 's' : ''}
          {filter !== 'all' && <> — <button style={pg.clearFilter} onClick={() => setFilter('all')}>Show all</button></>}
        </span>
      </div>

      {/* ── Questions list ── */}
      <div style={pg.listWrap}>
        {visible.length === 0 ? (
          <div style={pg.empty}>No questions in this category.</div>
        ) : (
          visible.map((q, idx) => (
            <QuestionCard key={q.id} q={q} index={questions.indexOf(q)} />
          ))
        )}
      </div>

      {/* ── Footer ── */}
      <div style={pg.footer}>
        <p style={{ margin: 0, color: '#888', fontSize: '0.85rem' }}>
          ℹ️ MCQ answers are auto-graded. Subjective answers are marked manually by your examiner.
        </p>
        <button
          style={pg.homeBtn}
          onClick={() => navigate('/')}
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────── Page-level styles ───────────────────── */

const pg = {
  page:   { minHeight: '100vh', background: 'var(--bg-main)', paddingBottom: '3rem' },
  center: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' },

  hero: {
    background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)',
    color: '#fff',
    padding: '3rem 2rem',
    borderBottom: '1px solid rgba(0,0,0,0.1)',
  },
  heroInner: {
    maxWidth: '900px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    gap: '2rem',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  heroTitle: { margin: '0 0 0.5rem', fontSize: '2rem', fontWeight: 800 },
  heroSub:   { margin: '0.2rem 0', fontSize: '0.95rem', opacity: 0.9 },
  perfMsg:   { marginTop: '1rem', fontWeight: 800, fontSize: '1.2rem', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.9)', display: 'inline-block', borderRadius: 'var(--radius-md)' },

  statsRow: {
    maxWidth: '900px',
    margin: '2rem auto 0',
    padding: '0 1rem',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '1rem',
  },
  statCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '1.25rem 1rem',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-sm)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    gap: '0.25rem',
  },
  statNum:  { fontSize: '1.8rem', fontWeight: 800, lineHeight: 1 },
  statLabel:{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 },

  filterBar: {
    maxWidth: '900px',
    margin: '2rem auto 1rem',
    padding: '0 1rem',
  },
  clearFilter: {
    background: 'none',
    border: 'none',
    color: 'var(--primary)',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '0.9rem',
    padding: 0,
    textDecoration: 'underline',
  },

  listWrap: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '0 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  empty: {
    textAlign: 'center',
    padding: '4rem 2rem',
    background: '#fff',
    borderRadius: 'var(--radius-lg)',
    color: 'var(--text-muted)',
    border: '1px dashed var(--border)',
  },

  footer: {
    maxWidth: '900px',
    margin: '3rem auto 0',
    padding: '1.5rem 1rem 0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
    borderTop: '1px solid var(--border)',
  },
  homeBtn: {
    padding: '0.75rem 1.5rem',
    background: '#fff',
    color: 'var(--primary)',
    border: '1px solid var(--primary)',
    borderRadius: '999px',
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: '0.95rem',
    transition: 'background 0.2s',
  },
};

/* ─────────────────────── Question card styles ─────────────────── */

const qCard = {
  wrap: {
    background: 'var(--bg-card)',
    borderRadius: 'var(--radius-lg)',
    padding: '1.5rem',
    boxShadow: 'var(--shadow-md)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '0.75rem',
    marginBottom: '1rem',
  },
  meta: { display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' },
  qNum: {
    color: '#fff',
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: '0.8rem',
    flexShrink: 0,
  },
  typeChip: {
    padding: '0.2rem 0.6rem',
    borderRadius: '999px',
    fontSize: '0.75rem',
    fontWeight: 700,
  },
  marksText: { fontSize: '0.85rem', color: 'var(--text-muted)' },
  statusBadge: {
    padding: '0.3rem 0.8rem',
    borderRadius: '999px',
    fontSize: '0.85rem',
    fontWeight: 700,
  },

  text: {
    margin: '0 0 1.25rem',
    color: 'var(--text-main)',
    fontSize: '1.05rem',
    lineHeight: 1.6,
    fontWeight: 500,
  },

  // MCQ
  optionsList: { display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  option: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.9rem',
    transition: 'all 0.1s',
  },
  optionKey: {
    fontWeight: 800,
    minWidth: '22px',
    fontSize: '0.9rem',
  },
  optionBadge: {
    marginLeft: 'auto',
    padding: '0.2rem 0.7rem',
    borderRadius: '999px',
    fontSize: '0.75rem',
    fontWeight: 700,
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  missedNote: {
    marginTop: '1rem',
    padding: '0.75rem 1rem',
    background: 'var(--warning-light)',
    border: '1px solid var(--warning)',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.85rem',
    color: '#92400e', /* amber-900 */
  },

  // Subjective
  subLabel:   { margin: '0 0 0.5rem', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-muted)' },
  subAnswer: {
    padding: '1rem',
    background: 'var(--bg-main)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.95rem',
    color: 'var(--text-main)',
    whiteSpace: 'pre-wrap',
    lineHeight: 1.7,
    minHeight: '80px',
  },
  pendingNote: {
    margin: '1rem 0 0',
    fontSize: '0.85rem',
    color: '#1e40af', /* blue-800 */
    background: 'var(--primary-light)',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
  },
  noAnswerBox: {
    padding: '1rem',
    background: '#f8fafc', /* slate-50 */
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    fontStyle: 'italic',
  },
};
