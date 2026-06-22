import axios from 'axios';
import store from '../redux/store/store';
import { logout } from '../redux/slices/authSlice';

// ── 1. Django 백엔드 인스턴스
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ── 2. 요청 인터셉터: accessToken 자동 첨부
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

// ── 3. 응답 인터셉터: 401 → refresh → 재요청
let isRefreshing = false;
let waitQueue = [];

const processQueue = (error, token = null) => {
  waitQueue.forEach(({ resolve, reject }) =>
    error ? reject(error) : resolve(token),
  );
  waitQueue = [];
};

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const original = error.config;

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        waitQueue.push({ resolve, reject });
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const refresh = localStorage.getItem('refreshToken');
      if (!refresh) throw new Error('no refresh token');

      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL ?? 'http://localhost:8000'}/api/v1/auth/token/refresh/`,
        { refresh },
      );

      const newAccess = data.data.access;
      localStorage.setItem('accessToken', newAccess);
      processQueue(null, newAccess);

      original.headers.Authorization = `Bearer ${newAccess}`;
      return api(original);
    } catch (err) {
      processQueue(err, null);
      store.dispatch(logout()); // Redux 상태 초기화 + localStorage 정리
      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;
