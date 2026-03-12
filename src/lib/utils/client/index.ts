import axios from 'axios';
import { BASE_URL } from '@env';
import { getAccessToken } from 'lib/utils/user';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 300000, // 5 minutes for large uploads
  maxContentLength: Infinity,
  maxBodyLength: Infinity,
  headers: {
    'Content-Type': 'application/json'
  }
});

client.interceptors.request.use(
  async config => {
    const accessToken = getAccessToken();

    if (accessToken) {
      config.headers['x-token'] = accessToken;
      console.log('✅ Access token added to request:', accessToken);
    } else {
      console.warn('⚠️ No access token found for request:', config.url);
    }
    
    if (config.data instanceof FormData) {
      config.headers['Content-Type'] = 'multipart/form-data';
    }

    return config;
  },
  async error => {
    return error;
  }
);

client.interceptors.response.use(
  response => {
    return response;
  },
  async error => {
    // Handle session expired error
    if (error?.response?.status === 403 && 
        (error?.response?.data?.message === 'SessionExpired' || 
         error?.response?.data?.error === 'SessionExpired')) {
      console.log('⚠️ Session expired, performing complete logout...');
      
      try {
        // Perform complete logout
        const { performCompleteLogout, resetZustandStores } = await import('lib/utils/logout');
        await performCompleteLogout();
        
        // Reset Zustand stores
        resetZustandStores();
        
        // Navigate to auth screen
        const { navigationRef } = await import('lib/utils/navigation');
        const { CommonActions } = await import('@react-navigation/native');
        
        if (navigationRef.current) {
          navigationRef.current.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'AuthStack' }],
            })
          );
        }
        
        console.log('✅ Session expired logout completed');
      } catch (logoutError) {
        console.error('❌ Error during session expired logout:', logoutError);
      }
    }
    
    return Promise.reject(error);
  }
);

export default client;
