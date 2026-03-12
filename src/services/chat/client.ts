import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { CHAT_API_BASE_URL } from '@env';
import { getAccessToken } from 'lib/utils/user';
// Create chat-specific API client
const chatClient: AxiosInstance = axios.create({
  baseURL: CHAT_API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - Add authentication token
chatClient.interceptors.request.use(
  async (config: AxiosRequestConfig) => {
    const accessToken = getAccessToken();

    if (accessToken && config.headers) {
      config.headers['x-token'] = accessToken;
      config.headers['Authorization'] = `Bearer ${accessToken}`;
    } else {
      console.warn('⚠️ No access token found for chat request:', config.url);
    }
    
    if (config.data instanceof FormData && config.headers) {
      config.headers['Content-Type'] = 'multipart/form-data';
    }

    return config;
  },
  async error => {
    console.log('🔴 Chat API error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors
chatClient.interceptors.response.use(
  response => {
    return response;
  },
  async error => {
    console.log('🔴 Chat API error:', error);
    // Handle session expired error
    if (error?.response?.status === 401 || 
        error?.response?.status === 403) {
      console.log('⚠️ Chat API authentication error');
      
      // You can add logout logic here if needed
      // Similar to the main client
    }
    
    return Promise.reject(error);
  }
);

export default chatClient;

