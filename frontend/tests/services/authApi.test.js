/** Tests for Auth API service. */
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the base api module
vi.mock('../../src/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('Auth API Service', () => {
  let authApi;
  let mockApi;

  beforeEach(async () => {
    vi.clearAllMocks();
    mockApi = (await import('../../src/services/api')).default;
    authApi = await import('../../src/services/authApi');
  });

  it('should login with email and password', async () => {
    const mockResponse = { token: 'abc123', user: { id: '1', email: 'test@example.com' } };
    mockApi.post.mockResolvedValue({ data: mockResponse });

    const result = await authApi.login('test@example.com', 'testpass');
    expect(result.data).toEqual(mockResponse);
    expect(mockApi.post).toHaveBeenCalledWith('/auth/login', {
      email: 'test@example.com',
      password: 'testpass',
    });
  });

  it('should register a new user', async () => {
    const mockResponse = { success: true, user: { id: '2' } };
    mockApi.post.mockResolvedValue({ data: mockResponse });

    const result = await authApi.signup('new@example.com', 'SecureP@ss1', 'newuser');
    expect(result.data).toEqual(mockResponse);
    expect(mockApi.post).toHaveBeenCalledWith('/auth/signup', {
      email: 'new@example.com',
      password: 'SecureP@ss1',
      username: 'newuser',
    });
  });

  it('should get user profile', async () => {
    const mockProfile = { id: '1', email: 'test@example.com', progress: {} };
    mockApi.get.mockResolvedValue({ data: mockProfile });

    const result = await authApi.getProfile();
    expect(result.data).toEqual(mockProfile);
    expect(mockApi.get).toHaveBeenCalledWith('/auth/profile');
  });

  it('should handle login failure', async () => {
    mockApi.post.mockRejectedValue(new Error('Invalid credentials'));

    await expect(authApi.login('wrong@email.com', 'wrongpass'))
      .rejects.toThrow('Invalid credentials');
  });
});
