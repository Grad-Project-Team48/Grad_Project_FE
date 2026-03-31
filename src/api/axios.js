/**
 * [Grad_Project_FE repo 교체 가이드]
 * 파일: src/api/axios.js  (기존 파일 전체를 아래로 교체)
 *
 * 변경 사항:
 *  1. baseURL → Django(8000) 로 변경
 *  2. 401 응답 시 refresh 토큰으로 자동 재발급 로직 추가
 *  3. refresh 실패 시 로컬스토리지 초기화 후 /login 리다이렉트
 */

import axios from 'axios';

// ── 1. Django 백엔드 인스턴스 ──────────────────────────────────
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ── 2. 요청 인터셉터: accessToken 자동 첨부 ───────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── 3. 응답 인터셉터: 401 → refresh → 재요청 ─────────────────
let isRefreshing = false;
let waitQueue = [];   // 갱신 대기 중인 요청들

const processQueue = (error, token = null) => {
  waitQueue.forEach(({ resolve, reject }) =>
    error ? reject(error) : resolve(token)
  );
  waitQueue = [];
};

api.interceptors.response.use(
  (response) => response.data,  // 기존 동작 유지: response.data 바로 반환
  async (error) => {
    const original = error.config;

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // 이미 갱신 중이면 큐에 넣고 대기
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
        `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/v1/auth/token/refresh/`,
        { refresh },
      );

      const newAccess = data.data.access;
      localStorage.setItem('accessToken', newAccess);
      processQueue(null, newAccess);

      original.headers.Authorization = `Bearer ${newAccess}`;
      return api(original);
    } catch (err) {
      processQueue(err, null);
      // refresh 실패 → 로그아웃
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  },
);

export default api;


// ── 4. WebSocket 서버(SERVER repo, 포트 4000) 연결 헬퍼 ───────
/**
 * socket.io-client 연결 예시.
 * FE에서 socket을 초기화하는 파일(예: src/socket.js)에 복사해서 사용하세요.
 *
 *   import { io } from 'socket.io-client';
 *
 *   const socket = io(import.meta.env.VITE_WS_URL || 'http://localhost:4000', {
 *     auth: {
 *       token: localStorage.getItem('accessToken'),  // Django JWT를 그대로 사용
 *     },
 *     autoConnect: false,  // 필요할 때만 connect() 호출
 *   });
 *
 *   // 문서 열 때
 *   socket.connect();
 *   socket.emit('room:join', {
 *     roomId: documentId,          // 문서 ID를 room ID로 사용
 *     sessionToken: sessionToken,  // 재접속용 (localStorage에 저장해두세요)
 *   });
 *
 *   // 재접속 처리
 *   socket.on('room:joined', ({ sessionToken }) => {
 *     localStorage.setItem('sessionToken', sessionToken);
 *   });
 */
