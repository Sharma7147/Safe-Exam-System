import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth APIs
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
};

// Exam APIs
export const examAPI = {
  createExam: (data) => api.post('/exams', data),
  listExams: () => api.get('/exams'),
  getExam: (examId) => api.get(`/exams/${examId}`),
  updateExam: (examId, data) => api.put(`/exams/${examId}`, data),
  deleteExam: (examId) => api.delete(`/exams/${examId}`),
  validateExamLink: (examLink) => api.get(`/exams/link/${examLink}`),
  getExamDetailsByLink: (examLink) => api.get(`/exams/link/${examLink}/details`),
};

// Question APIs
export const questionAPI = {
  addQuestion: (examId, data) => api.post(`/questions/exam/${examId}`, data),
  getQuestionsForExam: (examId) => api.get(`/questions/exam/${examId}`),
  getQuestionsForStudent: (examId) => api.get(`/questions/student/${examId}`),
  updateQuestion: (questionId, data) => api.put(`/questions/${questionId}`, data),
  deleteQuestion: (questionId) => api.delete(`/questions/${questionId}`),
};

// Attempt APIs
export const attemptAPI = {
  startExam: (data) => api.post('/attempts', data),
  getAttempt: (attemptId) => api.get(`/attempts/${attemptId}`),
  submitAnswer: (attemptId, data) => api.post(`/attempts/${attemptId}/answers`, data),
  submitExam: (attemptId) => api.post(`/attempts/${attemptId}/submit`),
  getExamAttempts: (examId) => api.get(`/attempts/exam/${examId}`),
  // Check if student already submitted (used on ExamEntry to redirect to review)
  findAttempt: (examLink, studentEmail) =>
    api.get(`/attempts/find?exam_link=${encodeURIComponent(examLink)}&student_email=${encodeURIComponent(studentEmail)}`),
  // Full Q&A result for student self-review after submission
  getAttemptResult: (attemptId) => api.get(`/attempts/result/${attemptId}`),
};

// Violation APIs
export const violationAPI = {
  logViolation: (attemptId, data) => api.post(`/violations/${attemptId}`, data),
  getViolations: (attemptId) => api.get(`/violations/${attemptId}`),
  getViolationCount: (attemptId) => api.get(`/violations/${attemptId}/count`),
};

export default api;
