import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { examAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Loading from '../Common/Loading';
import CreateExam from './CreateExam';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const response = await examAPI.listExams();
      setExams(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch exams');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteExam = async (examId) => {
    if (!window.confirm('Are you sure you want to delete this exam?')) {
      return;
    }

    try {
      await examAPI.deleteExam(examId);
      setExams((prev) => prev.filter((e) => e.id !== examId));
    } catch (err) {
      setError('Failed to delete exam');
    }
  };

  const handleExamCreated = (newExam) => {
    setExams((prev) => [newExam, ...prev]);
    setShowCreateModal(false);
  };

  if (loading) {
    return <Loading message="Loading exams..." />;
  }

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', minHeight: 'calc(100vh - 70px)' }}>
      {/* Dashboard Top Header */}
      <div style={styles.topHeader}>
        <div className="container flex-between" style={styles.topHeaderInner}>
          <div>
            <h2 style={{ margin: 0, color: '#fff', fontSize: '1.75rem' }}>Examiner Dashboard</h2>
            <p style={{ margin: '0.25rem 0 0', color: 'rgba(255,255,255,0.8)', fontSize: '0.95rem' }}>
              Welcome back, {user?.full_name || user?.email}
            </p>
          </div>
          <button onClick={() => setShowCreateModal(true)} className="btn" style={styles.createBtn}>
            <span style={{ fontSize: '1.25rem' }}>+</span> Create New Exam
          </button>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
        {error && <div className="alert alert-danger animate-fade-in">{error}</div>}

        {showCreateModal && (
          <CreateExam
            onClose={() => setShowCreateModal(false)}
            onExamCreated={handleExamCreated}
          />
        )}

        {exams.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
            <h3 style={{ color: 'var(--text-main)', marginBottom: '0.5rem' }}>No Exams Yet</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto' }}>
              You haven't created any exams. Click the Create New Exam button above to set up your first assessment.
            </p>
          </div>
        ) : (
          <div style={styles.grid}>
            {exams.map((exam) => (
              <div key={exam.id} className="card animate-fade-in" style={styles.examCard}>
                <div style={styles.cardHeader}>
                  <h3 style={styles.examTitle}>{exam.title}</h3>
                  <span style={{
                    ...styles.statusChip,
                    backgroundColor: exam.is_active ? 'var(--success-light)' : 'var(--border)',
                    color: exam.is_active ? 'var(--success-hover)' : 'var(--text-muted)'
                  }}>
                    {exam.is_active ? '● Active' : '○ Inactive'}
                  </span>
                </div>
                
                <p style={styles.examDesc}>{exam.description || 'No description provided.'}</p>
                
                <div style={styles.metaRow}>
                  <div style={styles.metaItem}>
                    <span style={styles.metaIcon}>⏱</span>
                    <strong>{exam.duration}</strong> min
                  </div>
                </div>

                <div style={styles.linkContainer}>
                  <label style={styles.linkLabel}>Shareable Exam Link</label>
                  <div style={styles.linkInputWrapper}>
                    <input
                      type="text"
                      readOnly
                      value={`${window.location.origin}/exam/${exam.exam_link}`}
                      style={styles.linkInput}
                      onClick={(e) => {
                        e.target.select();
                        navigator.clipboard.writeText(e.target.value);
                      }}
                      title="Click to copy"
                    />
                    <button 
                      style={styles.copyOverlayBtn} 
                      onClick={() => navigator.clipboard.writeText(`${window.location.origin}/exam/${exam.exam_link}`)}
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div style={styles.cardFooter}>
                  <button
                    className="btn"
                    style={{ ...styles.actionBtn, backgroundColor: 'var(--primary-light)', color: 'var(--primary-hover)' }}
                    onClick={() => navigate(`/exam-submissions/${exam.id}`)}
                  >
                    📊 View Submissions
                  </button>
                  <button
                    className="btn"
                    style={{ ...styles.actionBtn, backgroundColor: 'var(--danger-light)', color: 'var(--danger)', flex: 0 }}
                    onClick={() => handleDeleteExam(exam.id)}
                    title="Delete Exam"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  topHeader: {
    background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)',
    padding: '2rem 0',
    boxShadow: 'var(--shadow-md)',
  },
  topHeaderInner: {
    flexWrap: 'wrap',
    gap: '1rem',
  },
  createBtn: {
    backgroundColor: '#fff',
    color: 'var(--primary)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    borderRadius: '999px',
    padding: '0.5rem 1.5rem',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '1.5rem',
  },
  examCard: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    overflow: 'hidden',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '1rem',
    marginBottom: '0.5rem',
  },
  examTitle: {
    margin: 0,
    fontSize: '1.25rem',
    lineHeight: 1.3,
  },
  statusChip: {
    fontSize: '0.75rem',
    fontWeight: 700,
    padding: '0.25rem 0.6rem',
    borderRadius: '999px',
    whiteSpace: 'nowrap',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  examDesc: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    marginBottom: '1rem',
    flex: 1,
  },
  metaRow: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1.25rem',
    paddingTop: '0.5rem',
    borderTop: '1px solid var(--border)',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '0.9rem',
    color: 'var(--text-main)',
  },
  metaIcon: {
    color: 'var(--primary)',
  },
  linkContainer: {
    backgroundColor: '#f8fafc',
    padding: '0.75rem',
    borderRadius: 'var(--radius-md)',
    marginBottom: '1.25rem',
    border: '1px solid var(--border)',
  },
  linkLabel: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-muted)',
    marginBottom: '0.25rem',
    display: 'block',
  },
  linkInputWrapper: {
    position: 'relative',
    display: 'flex',
  },
  linkInput: {
    padding: '0.4rem 0.5rem',
    fontSize: '0.85rem',
    backgroundColor: '#fff',
    borderColor: '#cbd5e1',
    cursor: 'copy',
    paddingRight: '60px',
  },
  copyOverlayBtn: {
    position: 'absolute',
    right: '4px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'var(--primary)',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    padding: '0.2rem 0.6rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  cardFooter: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: 'auto',
  },
  actionBtn: {
    padding: '0.6rem 1rem',
    fontSize: '0.9rem',
    flex: 1,
  }
};
