// frontend/src/services/userApi.js
/**
 * PacketVerse — User Data API Client.
 * Progress, bookmarks, quiz history, saved labs, AI memory, dashboard.
 * All endpoints require authentication (JWT is auto-attached via authApi interceptor).
 */

import axios from 'axios';
import { getToken } from './authApi';

const BASE = '/api/v1/user';

const api = axios.create({ baseURL: BASE, headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Progress ──────────────────────────────────────────────

export async function recordProgress(data) {
  const res = await api.post('/progress', data);
  return res.data;
}

export async function getProgress() {
  const res = await api.get('/progress');
  return res.data;
}

export async function getProgressSummary() {
  const res = await api.get('/progress/summary');
  return res.data;
}

export async function getRecentActivity(limit = 10) {
  const res = await api.get(`/progress/recent?limit=${limit}`);
  return res.data;
}

export async function getWeakTopics() {
  const res = await api.get('/progress/weak');
  return res.data;
}

// ─── Bookmarks ─────────────────────────────────────────────

export async function createBookmark(data) {
  const res = await api.post('/bookmarks', data);
  return res.data;
}

export async function deleteBookmark(bookmarkId) {
  const res = await api.delete(`/bookmarks/${bookmarkId}`);
  return res.data;
}

export async function getBookmarks(resourceType) {
  const params = resourceType ? `?resource_type=${resourceType}` : '';
  const res = await api.get(`/bookmarks${params}`);
  return res.data;
}

// ─── Quiz History ──────────────────────────────────────────

export async function recordQuizAttempt(data) {
  const res = await api.post('/quiz-history', data);
  return res.data;
}

export async function getQuizHistory(topic, limit = 50) {
  const params = new URLSearchParams();
  if (topic) params.set('topic', topic);
  params.set('limit', limit);
  const res = await api.get(`/quiz-history?${params}`);
  return res.data;
}

export async function getQuizAnalytics() {
  const res = await api.get('/quiz-history/analytics');
  return res.data;
}

// ─── Saved Labs ────────────────────────────────────────────

export async function saveLab(data) {
  const res = await api.post('/labs', data);
  return res.data;
}

export async function getLabs(labType) {
  const params = labType ? `?lab_type=${labType}` : '';
  const res = await api.get(`/labs${params}`);
  return res.data;
}

export async function getLab(labId) {
  const res = await api.get(`/labs/${labId}`);
  return res.data;
}

export async function updateLab(labId, data) {
  const res = await api.patch(`/labs/${labId}`, data);
  return res.data;
}

export async function deleteLab(labId) {
  const res = await api.delete(`/labs/${labId}`);
  return res.data;
}

export async function exportLab(labId) {
  const res = await api.get(`/labs/${labId}/export`);
  return res.data;
}

export async function importLab(jsonData) {
  const res = await api.post('/labs/import', { json_data: jsonData });
  return res.data;
}

// ─── AI Memory ─────────────────────────────────────────────

export async function storeAIInteraction(data) {
  const res = await api.post('/ai-memory', data);
  return res.data;
}

export async function getAIHistory(sessionId = 'default', limit = 50) {
  const res = await api.get(`/ai-memory?session_id=${sessionId}&limit=${limit}`);
  return res.data;
}

export async function getAILearningPatterns() {
  const res = await api.get('/ai-memory/patterns');
  return res.data;
}

export async function getAIWeakConcepts() {
  const res = await api.get('/ai-memory/weak-concepts');
  return res.data;
}

export async function clearAIHistory(sessionId = 'default') {
  const res = await api.delete(`/ai-memory?session_id=${sessionId}`);
  return res.data;
}

// ─── Dashboard ─────────────────────────────────────────────

export async function getDashboard() {
  const res = await api.get('/dashboard');
  return res.data;
}
