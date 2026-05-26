/**
 * PacketVerse — AI Networking Tutor API Client
 * Provides methods for tutoring, quizzes, interviews,
 * troubleshooting, and learning path endpoints.
 */
import api from './api';

const AI_BASE = '/ai';

// ─── Individual named exports (for destructured imports) ─────

export const getOverview = () => api.get(`${AI_BASE}/overview`);
export const getConcepts = () => api.get(`${AI_BASE}/concepts`);

export const askTutor = (topic, question = 'Explain this concept', level = 'beginner') =>
  api.post(`${AI_BASE}/ask`, null, {
    params: { topic, question, level }
  });

export const getDeepDive = (protocol) =>
  api.get(`${AI_BASE}/deep-dive/${protocol}`);

export const getConceptMap = (topic = 'osi_model') =>
  api.get(`${AI_BASE}/concept-map`, { params: { topic } });

export const getLearningLevels = () => api.get(`${AI_BASE}/learning-levels`);

// ─── Quizzes ──────────────────────────────────────────────

export const getQuizTopics = () => api.get(`${AI_BASE}/quiz/topics`);

export const getQuizByTopic = (topic, difficulty = null, count = 5) =>
  api.get(`${AI_BASE}/quiz/by-topic`, {
    params: { topic, difficulty, count }
  });

export const getMixedQuiz = (level = 'beginner', count = 5) =>
  api.get(`${AI_BASE}/quiz/mixed`, {
    params: { level, count }
  });

export const getAdaptiveQuiz = () => api.get(`${AI_BASE}/quiz/adaptive`);

export const gradeQuiz = (quizId, answers, questions) =>
  api.post(`${AI_BASE}/quiz/grade`, {
    quiz_id: quizId,
    answers,
    questions
  });

export const getAllQuestions = () => api.get(`${AI_BASE}/questions`);

// ─── Interviews ───────────────────────────────────────────

export const getInterviewRoles = () => api.get(`${AI_BASE}/interview/roles`);
export const getInterviewCategories = () => api.get(`${AI_BASE}/interview/categories`);

export const generateInterviewSession = (roleId = 'entry_level', count = 5) =>
  api.get(`${AI_BASE}/interview/session`, {
    params: { role_id: roleId, count }
  });

export const getInterviewQuestionsByCategory = (category) =>
  api.get(`${AI_BASE}/interview/questions/${category}`);

export const gradeInterview = (answers, questions) =>
  api.post(`${AI_BASE}/interview/grade`, {
    answers,
    questions
  });

export const getInterviewTips = () => api.get(`${AI_BASE}/interview/tips`);

// ─── Troubleshooting ──────────────────────────────────────

export const getTroubleshootingScenarios = () =>
  api.get(`${AI_BASE}/troubleshooting/scenarios`);

export const getTroubleshootingCategories = () =>
  api.get(`${AI_BASE}/troubleshooting/categories`);

export const getTroubleshootingScenario = (scenarioId) =>
  api.get(`${AI_BASE}/troubleshooting/scenario/${scenarioId}`);

export const analyzeTroubleshooting = (data) =>
  api.post(`${AI_BASE}/troubleshooting/analyze`, data);

export const getTroubleshootingFlow = (scenarioId) =>
  api.get(`${AI_BASE}/troubleshooting/flow/${scenarioId}`);

// ─── Learning Paths ───────────────────────────────────────

export const getLearningPaths = () => api.get(`${AI_BASE}/learning-paths`);

export const getLearningPath = (pathId) =>
  api.get(`${AI_BASE}/learning-path/${pathId}`);

export const getRecommendations = () => api.get(`${AI_BASE}/recommendations`);

export const getMasteryMap = () => api.get(`${AI_BASE}/mastery`);

export const getAdaptiveSession = (conceptOrResults) => {
  // Accept either an array of previous results (expected by backend)
  // or a concept string (passed by LearningPathDashboard for convenience)
  const previous_results = Array.isArray(conceptOrResults) ? conceptOrResults : [];
  return api.post(`${AI_BASE}/adaptive-session`, { previous_results });
};

export const updateMastery = (results) =>
  api.post(`${AI_BASE}/mastery/update`, { results });

// ─── Aggregated object (for default import / aiApi.x usage) ──

export const aiApi = {
  getOverview,
  getConcepts,
  askTutor,
  getDeepDive,
  getConceptMap,
  getLearningLevels,
  getQuizTopics,
  getQuizByTopic,
  getMixedQuiz,
  getAdaptiveQuiz,
  gradeQuiz,
  getAllQuestions,
  getInterviewRoles,
  getInterviewCategories,
  generateInterviewSession,
  getInterviewQuestionsByCategory,
  gradeInterview,
  getInterviewTips,
  getTroubleshootingScenarios,
  getTroubleshootingCategories,
  getTroubleshootingScenario,
  analyzeTroubleshooting,
  getTroubleshootingFlow,
  getLearningPaths,
  getLearningPath,
  getRecommendations,
  getMasteryMap,
  getAdaptiveSession,
  updateMastery,
};

export default aiApi;
