import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { config } from '../config/config';

const TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

class ApiService {
  private api: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (token: string) => void;
    reject: (error: any) => void;
  }> = [];

  constructor() {
    this.api = axios.create({
      baseURL: config.SERVER_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor to attach token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem(TOKEN_KEY);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            }).then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return this.api(originalRequest);
            }).catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
            if (!refreshToken) {
              throw new Error('No refresh token');
            }

            const response = await this.api.post('/auth/refresh', { refreshToken });
            const { access_token, refresh_token } = response.data;

            await AsyncStorage.setItem(TOKEN_KEY, access_token);
            await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refresh_token);

            this.processQueue(null, access_token);

            originalRequest.headers.Authorization = `Bearer ${access_token}`;
            return this.api(originalRequest);
          } catch (refreshError) {
            this.processQueue(refreshError, null);
            await this.logout();
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private processQueue(error: any, token: string | null = null) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve(token!);
      }
    });
    this.failedQueue = [];
  }

  private async logout() {
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(REFRESH_TOKEN_KEY);
    // Optionally navigate to login screen
  }

  private handleError(error: AxiosError): string {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data as any;
      if (status === 400) return data.message || 'Bad request';
      if (status === 401) return 'Unauthorized';
      if (status === 403) return 'Forbidden';
      if (status === 404) return 'Not found';
      if (status === 500) return 'Server error';
      return data.message || 'An error occurred';
    } else if (error.request) {
      return 'Network error';
    } else {
      return error.message;
    }
  }

  // Auth methods
  async register(data: { email: string; password: string; name: string }): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.post('/auth/register', data);
      const { access_token, refresh_token } = response.data;
      await AsyncStorage.setItem(TOKEN_KEY, access_token);
      await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refresh_token);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async login(data: { email: string; password: string }): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.post('/auth/login', data);
      const { access_token, refresh_token } = response.data;
      await AsyncStorage.setItem(TOKEN_KEY, access_token);
      await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refresh_token);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async refresh(): Promise<any> {
    try {
      const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
      if (!refreshToken) throw new Error('No refresh token');
      const response: AxiosResponse = await this.api.post('/auth/refresh', { refreshToken });
      const { access_token, refresh_token } = response.data;
      await AsyncStorage.setItem(TOKEN_KEY, access_token);
      await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refresh_token);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async logoutUser(): Promise<void> {
    try {
      await this.api.post('/auth/logout');
    } catch (error) {
      // Ignore logout errors
    } finally {
      await this.logout();
    }
  }

  // User methods
  async getMe(): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.get('/users/me');
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async updateMe(data: any): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.put('/users/me', data);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async updatePushToken(pushToken: string): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.put('/users/me/push-token', { pushToken });
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async getUser(id: string): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.get(`/users/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  // Chat methods
  async getChats(): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.get('/chats');
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async getChat(id: string): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.get(`/chats/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async createChat(data: any): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.post('/chats', data);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  // Message methods
  async getMessages(chatId: string): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.get(`/chats/${chatId}/messages`);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async sendMessage(chatId: string, data: any): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.post(`/chats/${chatId}/messages`, data);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async markRead(chatId: string, messageId: string): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.put(`/chats/${chatId}/messages/${messageId}/read`);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async markDelivered(chatId: string, messageId: string): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.put(`/chats/${chatId}/messages/${messageId}/delivered`);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async searchUsers(query: string): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.get(`/users/search?q=${query}`);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  // Media methods
  async getPresignedUrl(data: { fileName: string; fileType: string; fileSize: number }): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.post('/media/presign', data);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async uploadMedia(fileUri: string, fileName: string, fileType: string, fileSize: number): Promise<any> {
    try {
      // Get presigned URL
      const presignData = await this.getPresignedUrl({ fileName, fileType, fileSize });

      // Upload to S3
      const uploadResponse = await fetch(presignData.signedUrl, {
        method: 'PUT',
        body: await (await fetch(fileUri)).blob(),
        headers: {
          'Content-Type': fileType,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Upload to S3 failed');
      }

      return {
        success: true,
        url: presignData.signedUrl.split('?')[0], // Public URL
        key: presignData.key,
      };
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError) || 'Upload failed');
    }
  }

  // Stories methods
  async getStories(): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.get('/stories');
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async createStory(data: { mediaUrl: string; thumbnailUrl?: string; type: 'image' | 'video' }): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.post('/stories', data);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async deleteStory(id: string): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.delete(`/stories/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }

  async viewStory(id: string): Promise<any> {
    try {
      const response: AxiosResponse = await this.api.post(`/stories/${id}/view`);
      return response.data;
    } catch (error) {
      throw new Error(this.handleError(error as AxiosError));
    }
  }
}

const apiService = new ApiService();
export default apiService;