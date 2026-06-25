import axios from 'axios';
import { BASE_URL, API_TOKEN } from '../constants/Config';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request Interceptor: Automatically attach the API Token to headers
apiClient.interceptors.request.use(
  (config) => {
    if (API_TOKEN) {
      config.headers['X-Api-Token'] = API_TOKEN;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Intercept and log/process response outcomes
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Pass the error down to authService for endpoint-specific error handling
    return Promise.reject(error);
  }
);

export default apiClient;
