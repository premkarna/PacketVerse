// frontend/src/services/authApi.js
/**
 * PacketVerse — Auth API Client.
 * Manages JWT tokens, user sessions, and authentication endpoints.
 */

import axios from 'axios';

const API_BASE = '/api/v1/auth';
const STORAGE_KEY = 'packetverse_token';

// ─── Token Management ──────────────────────────────────────

export function getToken() {
  return localStorage.getItem(STORAGE_KEY);
}

export function setToken(token) {
  localStorage.setItem(STORAGE_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(STORAGE_KEY);
}

export function isAuthenticated() {
  const token = getToken();
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

// ─── Axios Instance ───────────────────────────────────────

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses — clear token
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      clearToken();
    }
    return Promise.reject(err);
  }
);

// ─── Auth Endpoints ───────────────────────────────────────

export async function signup(username, email, password) {
  const res = await api.post('/signup', { username, email, password });
  return res.data;
}

export async function login(username, password) {
  const res = await api.post('/login', { username, password });
  return res.data;
}

export async function getMe() {
  const res = await api.get('/me');
  return res.data;
}

export async function verifyToken() {
  const res = await api.post('/verify-token');
  return res.data;
}

export async function getProfile() {
  const res = await api.get('/profile');
  return res.data;
}

export async function updateProfile(data) {
  const res = await api.patch('/profile', data);
  return res.data;
}

export async function getSettings() {
  const res = await api.get('/settings');
  return res.data;
}

export async function updateSettings(data) {
  const res = await api.patch('/settings', data);
  return res.data;
}

export default api;
