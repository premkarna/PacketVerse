/** Tests for API service layer. */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';

// Mock axios
vi.mock('axios');

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should make GET requests correctly', async () => {
    const mockData = { status: 'healthy', project: 'PacketVerse' };
    axios.get.mockResolvedValue({ data: mockData });

    const api = await import('../../src/services/api');
    const result = await api.default.get('/api/v1/health');
    expect(result.data).toEqual(mockData);
    expect(axios.get).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/health'),
      expect.any(Object)
    );
  });

  it('should make POST requests with body', async () => {
    const mockData = { success: true, token: 'abc123' };
    axios.post.mockResolvedValue({ data: mockData });

    const api = await import('../../src/services/api');
    const result = await api.default.post('/api/v1/auth/login', {
      email: 'test@example.com',
      password: 'testpass',
    });
    expect(result.data).toEqual(mockData);
    expect(axios.post).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/auth/login'),
      { email: 'test@example.com', password: 'testpass' },
      expect.any(Object)
    );
  });

  it('should handle network errors', async () => {
    axios.get.mockRejectedValue(new Error('Network Error'));

    const api = await import('../../src/services/api');
    await expect(api.default.get('/api/v1/test')).rejects.toThrow('Network Error');
  });

  it('should include auth token in requests', async () => {
    const token = 'test-token-123';
    localStorage.setItem('token', token);

    axios.get.mockResolvedValue({ data: {} });
    const api = await import('../../src/services/api');
    await api.default.get('/api/v1/user/profile');

    expect(axios.get).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: `Bearer ${token}`,
        }),
      })
    );

    localStorage.removeItem('token');
  });
});
