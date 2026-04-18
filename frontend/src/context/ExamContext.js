import React, { createContext, useState } from 'react';

export const ExamContext = createContext();

export const ExamProvider = ({ children }) => {
  const [currentExam, setCurrentExam] = useState(null);
  const [currentAttempt, setCurrentAttempt] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [violations, setViolations] = useState([]);

  const setExamData = (examData) => {
    setCurrentExam(examData);
  };

  const setAttemptData = (attemptData) => {
    setCurrentAttempt(attemptData);
  };

  const updateAnswer = (questionId, answerText) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answerText,
    }));
  };

  const getAnswer = (questionId) => {
    return answers[questionId] || '';
  };

  const addViolation = (violationType) => {
    setViolations((prev) => [
      ...prev,
      {
        type: violationType,
        timestamp: new Date(),
      },
    ]);
  };

  const reset = () => {
    setCurrentExam(null);
    setCurrentAttempt(null);
    setCurrentQuestion(0);
    setAnswers({});
    setViolations([]);
  };

  return (
    <ExamContext.Provider
      value={{
        currentExam,
        setExamData,
        currentAttempt,
        setAttemptData,
        currentQuestion,
        setCurrentQuestion,
        answers,
        updateAnswer,
        getAnswer,
        violations,
        addViolation,
        reset,
      }}
    >
      {children}
    </ExamContext.Provider>
  );
};

export const useExam = () => {
  const context = React.useContext(ExamContext);
  if (!context) {
    throw new Error('useExam must be used within an ExamProvider');
  }
  return context;
};
