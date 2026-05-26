/**
 * PacketVerse — Education Platform API Service
 * Provides HTTP client methods for educational topic loading, search, and dashboard.
 */
import axios from 'axios';

const API_BASE = '/api/v1/education';
const TIMEOUT_MS = 15000;

const eduClient = axios.create({
  baseURL: API_BASE,
  timeout: TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Get all topic categories for the sidebar.
 * GET /api/v1/education/categories
 */
export async function getCategories() {
  try {
    const response = await eduClient.get('/categories');
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.detail || `Categories fetch failed: ${error.message}`
    );
  }
}

/**
 * Get all topics, optionally filtered by category ID.
 * GET /api/v1/education/topics?category_id=xxx
 */
export async function getTopics(categoryId = null) {
  try {
    const params = categoryId ? { category_id: categoryId } : {};
    const response = await eduClient.get('/topics', { params });
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.detail || `Topics fetch failed: ${error.message}`
    );
  }
}

/**
 * Get full educational topic detail by topic ID.
 * GET /api/v1/education/topics/{topicId}?mode=beginner|intermediate|advanced
 */
export async function getTopicDetail(topicId, mode = 'beginner') {
  try {
    const response = await eduClient.get(`/topics/${topicId}`, {
      params: { mode },
    });
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.detail || `Topic '${topicId}' fetch failed: ${error.message}`
    );
  }
}

/**
 * Search educational topics.
 * GET /api/v1/education/search?q=query
 */
export async function searchTopics(query) {
  try {
    const response = await eduClient.get('/search', {
      params: { q: query },
    });
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.detail || `Search failed: ${error.message}`
    );
  }
}

/**
 * Set learning mode and get updated dashboard.
 * POST /api/v1/education/mode
 */
export async function setLearningMode(mode) {
  try {
    const response = await eduClient.post('/mode', { mode });
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.detail || `Learning mode update failed: ${error.message}`
    );
  }
}

/**
 * Get learning dashboard data.
 * GET /api/v1/education/dashboard?mode=beginner
 */
export async function getDashboard(mode = 'beginner') {
  try {
    const response = await eduClient.get('/dashboard', {
      params: { mode },
    });
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.detail || `Dashboard fetch failed: ${error.message}`
    );
  }
}

export default eduClient;
