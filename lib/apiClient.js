import axios from 'axios';
import { getToken } from './tokenStore';
import { errorBus, authBus } from './eventBus';
import { getErrorMessage } from './errorMessage';

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach the in-memory JWT to every outgoing request.
apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralised error handling -> red banner top-right, and forced logout on 401.
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;
        const message = getErrorMessage(error);

        if (!error?.config?.suppressErrorBanner) {
            errorBus.publish({ message, status });
        }

        if (status === 401) {
            authBus.publish({ reason: 'unauthorized' });
        }

        return Promise.reject(error);
    }
);

export default apiClient;
