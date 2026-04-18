import React, { useState } from 'react';
import { examAPI, questionAPI } from '../../services/api';
import { QUESTION_TYPES } from '../../utils/constants';

export default function CreateExam({ onClose, onExamCreated }) {
  const [step, setStep] = useState(1); // 1: Exam details, 2: Add questions
  const [examData, setExamData] = useState({
    title: '',
    description: '',
    duration: 30,
  });
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState({
    question_text: '',
    question_type: 'mcq',
    marks: 1,
    options: { A: '', B: '', C: '', D: '' },
    correct_answer: '',
  });
  const [createdExam, setCreatedExam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleExamChange = (e) => {
    const { name, value } = e.target;
    setExamData((prev) => ({
      ...prev,
      [name]: name === 'duration' ? parseInt(value) : value,
    }));
  };

  const handleQuestionChange = (e) => {
    const { name, value } = e.target;
    setCurrentQuestion((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleOptionChange = (key, value) => {
    setCurrentQuestion((prev) => ({
      ...prev,
      options: {
        ...prev.options,
        [key]: value,
      },
    }));
  };

  const addQuestion = () => {
    if (!currentQuestion.question_text) {
      setError('Please enter question text');
      return;
    }

    if (currentQuestion.question_type === 'mcq') {
      if (!currentQuestion.correct_answer) {
        setError('Please select correct answer for MCQ');
        return;
      }
    }

    setQuestions((prev) => [...prev, { ...currentQuestion, sequence: prev.length + 1 }]);
    setCurrentQuestion({
      question_text: '',
      question_type: 'mcq',
      marks: 1,
      options: { A: '', B: '', C: '', D: '' },
      correct_answer: '',
    });
    setError('');
  };

  const removeQuestion = (index) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCreateExam = async () => {
    if (!examData.title || !examData.duration) {
      setError('Please fill in exam details');
      return;
    }

    setLoading(true);

    try {
      // Create exam
      const examResponse = await examAPI.createExam(examData);
      setCreatedExam(examResponse.data);

      // Add questions
      for (const q of questions) {
        await questionAPI.addQuestion(examResponse.data.id, {
          question_text: q.question_text,
          question_type: q.question_type,
          marks: q.marks,
          sequence: q.sequence,
          options: q.question_type === 'mcq' ? q.options : null,
          correct_answer: q.question_type === 'mcq' ? q.correct_answer : null,
        });
      }

      onExamCreated(examResponse.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create exam');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div className="card" style={styles.modal}>
        <div style={styles.header}>
          <h2>Create Exam</h2>
          <button
            onClick={onClose}
            style={styles.closeBtn}
          >
            ✕
          </button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {step === 1 ? (
          <div>
            <div className="form-group">
              <label>Exam Title *</label>
              <input
                type="text"
                name="title"
                value={examData.title}
                onChange={handleExamChange}
                placeholder="e.g., Math Quiz"
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={examData.description}
                onChange={handleExamChange}
                placeholder="Exam description..."
              />
            </div>

            <div className="form-group">
              <label>Duration (minutes) *</label>
              <input
                type="number"
                name="duration"
                value={examData.duration}
                onChange={handleExamChange}
                min="1"
              />
            </div>

            <div style={styles.actions}>
              <button
                onClick={() => setStep(2)}
                className="btn btn-primary"
              >
                Next - Add Questions
              </button>
              <button
                onClick={onClose}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div>
            <h3>Add Questions</h3>

            <div className="form-group">
              <label>Question *</label>
              <textarea
                value={currentQuestion.question_text}
                onChange={handleQuestionChange}
                name="question_text"
                placeholder="Enter question..."
              />
            </div>

            <div className="form-group">
              <label>Question Type *</label>
              <select
                value={currentQuestion.question_type}
                onChange={handleQuestionChange}
                name="question_type"
              >
                {Object.entries(QUESTION_TYPES).map(([key, value]) => (
                  <option key={key} value={value}>
                    {key === 'MCQ' ? 'Multiple Choice' : 'Subjective'}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Marks</label>
              <input
                type="number"
                value={currentQuestion.marks}
                onChange={handleQuestionChange}
                name="marks"
                min="1"
              />
            </div>

            {currentQuestion.question_type === 'mcq' && (
              <div>
                <label>Options</label>
                {Object.keys(currentQuestion.options).map((key) => (
                  <div key={key} style={{ marginBottom: '0.5rem' }}>
                    <input
                      type="text"
                      placeholder={`Option ${key}`}
                      value={currentQuestion.options[key]}
                      onChange={(e) => handleOptionChange(key, e.target.value)}
                    />
                  </div>
                ))}

                <div className="form-group">
                  <label>Correct Answer *</label>
                  <select
                    value={currentQuestion.correct_answer}
                    onChange={handleQuestionChange}
                    name="correct_answer"
                  >
                    <option value="">Select...</option>
                    {Object.keys(currentQuestion.options).map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <button
              onClick={addQuestion}
              className="btn btn-success"
              style={{ marginBottom: '1rem' }}
            >
              Add Question
            </button>

            <div style={styles.questionsList}>
              <h4>Added Questions ({questions.length})</h4>
              {questions.map((q, idx) => (
                <div key={idx} style={styles.questionItem}>
                  <div>
                    <strong>{idx + 1}. {q.question_text}</strong>
                    <div style={{ fontSize: '0.9rem', color: '#666' }}>
                      Type: {q.question_type} | Marks: {q.marks}
                    </div>
                  </div>
                  <button
                    onClick={() => removeQuestion(idx)}
                    className="btn btn-danger"
                    style={{ padding: '0.25rem 0.75rem' }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div style={styles.actions}>
              <button
                onClick={handleCreateExam}
                className="btn btn-success"
                disabled={loading || questions.length === 0}
              >
                {loading ? 'Creating...' : 'Create Exam'}
              </button>
              <button
                onClick={() => setStep(1)}
                className="btn btn-secondary"
              >
                Back
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '1rem',
  },
  modal: {
    width: '100%',
    maxWidth: '600px',
    maxHeight: '90vh',
    overflowY: 'auto',
    borderRadius: 'var(--radius-xl)',
    boxShadow: 'var(--shadow-xl)',
    padding: '2rem',
    margin: 0,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    color: 'var(--text-muted)',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.2s',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '2rem',
  },
  questionsList: {
    marginTop: '2rem',
    padding: '1.5rem',
    backgroundColor: 'var(--bg-main)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    maxHeight: '300px',
    overflowY: 'auto',
  },
  questionItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '1rem',
    backgroundColor: '#fff',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    marginBottom: '0.75rem',
    gap: '1rem',
    boxShadow: 'var(--shadow-sm)',
  },
};
