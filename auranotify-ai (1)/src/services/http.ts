import axios, { AxiosError } from 'axios';
import { tokenStorage } from './tokenStorage';

const API_BASE_URL = 'http://localhost:3454/api';

let isBootstrapped = false;

export const markBootstrapped = () => {
  isBootstrapped = true;
};

export const http = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

http.interceptors.request.use((config) => {
  const token = tokenStorage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Log notifications create request
  if (config.url?.includes('/notifications/create')) {
    console.log('\n🔵 AXIOS REQUEST TO /notifications/create');
    console.log('📤 Request Body:', JSON.stringify(config.data, null, 2));
    console.log('📌 recipients field:', config.data?.recipients);
    console.log('📌 selectedUsers field:', config.data?.selectedUsers);
    console.log('🔵 END REQUEST\n');
  }

  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ error?: string; message?: string }>) => {
    if (error.response?.status === 401 && isBootstrapped) {
      tokenStorage.clearAll();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
    }

    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'Request failed';

    return Promise.reject(new Error(message));
  }
);

