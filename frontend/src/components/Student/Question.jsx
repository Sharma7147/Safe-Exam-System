import React from 'react';

export default function Question({
  question,
  answer,
  onAnswerChange,
  questionNumber,
  totalQuestions,
}) {
  return (
    <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.3rem' }}>
          Question <span style={{ color: 'var(--primary)' }}>{questionNumber}</span> of {totalQuestions}
        </h3>
        <div style={{ 
          backgroundColor: 'var(--primary-light)', 
          color: 'var(--primary-hover)', 
          padding: '0.3rem 0.8rem', 
          borderRadius: '999px',
          fontWeight: 600,
          fontSize: '0.85rem'
        }}>
          {question.marks} Mark{question.marks !== 1 ? 's' : ''}
        </div>
      </div>

      <div style={{ fontSize: '1.15rem', lineHeight: 1.6, marginBottom: '2rem', color: 'var(--text-main)' }}>
        {question.question_text}
      </div>

      {question.question_type === 'mcq' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {question.options &&
            Object.entries(question.options).map(([key, value]) => {
              const isSelected = answer === key;
              return (
                <label
                  key={key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '1rem 1.25rem',
                    borderRadius: 'var(--radius-md)',
                    border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                    backgroundColor: isSelected ? 'var(--primary-light)' : '#fff',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: isSelected ? 'var(--shadow-sm)' : 'none',
                  }}
                >
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={key}
                    checked={isSelected}
                    onChange={(e) => onAnswerChange(e.target.value)}
                    style={{
                      width: '18px',
                      height: '18px',
                      marginRight: '1rem',
                      accentColor: 'var(--primary)'
                    }}
                  />
                  <span style={{ fontSize: '1.05rem', fontWeight: isSelected ? 500 : 400, color: 'var(--text-main)' }}>
                    <strong style={{ marginRight: '0.5rem', color: isSelected ? 'var(--primary)' : 'inherit' }}>{key}.</strong> {value}
                  </span>
                </label>
              );
            })}
        </div>
      ) : (
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            Your Answer:
          </label>
          <textarea
            value={answer || ''}
            onChange={(e) => onAnswerChange(e.target.value)}
            placeholder="Type your detailed answer here..."
            style={{ 
              minHeight: '200px', 
              fontSize: '1.05rem',
              padding: '1.25rem'
            }}
          />
        </div>
      )}
    </div>
  );
}
