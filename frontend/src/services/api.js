import axios from 'axios';

export const API_TARGET_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

function resolveBaseUrl() {
  const isBrowser = typeof window !== 'undefined';
  const isViteHost =
    isBrowser &&
    (import.meta.env.DEV || ['5173', '5174', '4173'].includes(window.location.port));

  if (isViteHost && import.meta.env.VITE_USE_PROXY !== 'false') {
    return '/api';
  }

  return API_TARGET_URL;
}

export const RESOLVED_API_BASE_URL = resolveBaseUrl();

const api = axios.create({
  baseURL: RESOLVED_API_BASE_URL,
  timeout: 30000,
  headers: {
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    config.metadata = { startTime: performance.now() };
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    if (response.config?.metadata?.startTime) {
      response.latencyMs = Math.round(
        performance.now() - response.config.metadata.startTime
      );
    }
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const serverDetail =
      error.response?.data?.detail ||
      error.response?.data?.error ||
      error.response?.data?.message;

    let userMessage = 'Unable to complete the request.';

    if (error.code === 'ECONNABORTED') {
      userMessage =
        'The request timed out while waiting for the NYX backend. Please try again.';
    } else if (!error.response) {
      userMessage = `Cannot reach the NYX backend server (${API_TARGET_URL}). Verify FastAPI is running on port 8000.`;
    } else if (typeof serverDetail === 'string' && serverDetail.trim()) {
      userMessage = serverDetail;
    } else if (Array.isArray(serverDetail) && serverDetail.length > 0) {
      userMessage = serverDetail.map((d) => d.msg || 'Validation error').join('; ');
    } else if (status >= 500) {
      userMessage = `NYX backend returned server error (${status}).`;
    } else if (status === 404) {
      userMessage = 'Requested API endpoint was not found on the backend.';
    } else if (status === 400 || status === 422) {
      userMessage = 'Invalid parameters were submitted to the backend.';
    }

    error.userMessage = userMessage;
    return Promise.reject(error);
  }
);

export async function getSystemHealth() {
  const start = performance.now();
  try {
    const response = await api.get('/', { timeout: 5000 });
    return {
      online: true,
      latencyMs: response.latencyMs ?? Math.round(performance.now() - start),
      data: response.data,
      error: null,
    };
  } catch (error) {
    return {
      online: false,
      latencyMs: null,
      data: null,
      error: error.userMessage || 'Backend service unavailable',
    };
  }
}

export default api;
