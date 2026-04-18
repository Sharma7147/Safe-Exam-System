// Helper functions

export const formatTime = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return [hours, minutes, secs]
    .map((val) => (val < 10 ? `0${val}` : val))
    .join(':');
};

export const calculateProgress = (currentQuestion, totalQuestions) => {
  return Math.round((currentQuestion / totalQuestions) * 100);
};

export const calculateScore = (answers, questions) => {
  let correct = 0;
  let totalMarks = 0;

  questions.forEach((question) => {
    totalMarks += question.marks;
    const answer = answers.find((a) => a.question_id === question.id);
    if (answer && answer.is_correct) {
      correct += question.marks;
    }
  });

  return {
    correct,
    totalMarks,
    percentage: totalMarks > 0 ? (correct / totalMarks) * 100 : 0,
  };
};

export const getLocalStorageItem = (key) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
};

export const setLocalStorageItem = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Handle storage quota exceeded
  }
};

export const removeLocalStorageItem = (key) => {
  localStorage.removeItem(key);
};
