import apiService from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

// Mock axios
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  })),
}));

describe('ApiService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should login successfully', async () => {
      const mockResponse = {
        data: {
          user: { id: '1', name: 'Test User' },
          access_token: 'mock-token',
          refresh_token: 'mock-refresh-token',
        },
      };

      const mockPost = jest.fn().mockResolvedValue(mockResponse);
      const mockApi = {
        interceptors: {
          request: { use: jest.fn() },
          response: { use: jest.fn() },
        },
        post: mockPost,
      };

      // Mock the axios create to return our mock api
      require('axios').create.mockReturnValue(mockApi);

      // Re-import to get the new instance
      jest.resetModules();
      const apiServiceModule = require('../services/api');
      const testApiService = apiServiceModule.default;

      const result = await testApiService.login({
        email: 'test@example.com',
        password: 'password',
      });

      expect(mockPost).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password',
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('should handle login error', async () => {
      const mockError = new Error('Invalid credentials');
      const mockPost = jest.fn().mockRejectedValue(mockError);

      const mockApi = {
        interceptors: {
          request: { use: jest.fn() },
          response: { use: jest.fn() },
        },
        post: mockPost,
      };

      require('axios').create.mockReturnValue(mockApi);

      jest.resetModules();
      const apiServiceModule = require('../services/api');
      const testApiService = apiServiceModule.default;

      await expect(
        testApiService.login({
          email: 'test@example.com',
          password: 'wrong-password',
        })
      ).rejects.toThrow('Invalid credentials');
    });
  });

  describe('getMe', () => {
    it('should get current user', async () => {
      const mockResponse = {
        data: { id: '1', name: 'Test User', email: 'test@example.com' },
      };

      const mockGet = jest.fn().mockResolvedValue(mockResponse);
      const mockApi = {
        interceptors: {
          request: { use: jest.fn() },
          response: { use: jest.fn() },
        },
        get: mockGet,
        post: jest.fn(),
        put: jest.fn(),
        delete: jest.fn(),
      };

      require('axios').create.mockReturnValue(mockApi);

      jest.resetModules();
      const apiServiceModule = require('../services/api');
      const testApiService = apiServiceModule.default;

      const result = await testApiService.getMe();

      expect(mockGet).toHaveBeenCalledWith('/users/me');
      expect(result).toEqual(mockResponse.data);
    });
  });
});