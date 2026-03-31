/**
 * [Grad_Project_FE repo 신규 파일]
 * 파일: src/api/auth.js
 *
 * 로그인·회원가입 관련 API 호출 함수 모음.
 * 컴포넌트에서 import 해서 사용합니다.
 */

import api from './axios';

// ── 회원가입 플로우 ────────────────────────────────────────────

/** 이메일 중복 확인 */
export const checkEmail = (email) =>
  api.post('/api/v1/auth/email-check/', { email });

/** 인증코드 발송 */
export const sendVerificationCode = (email) =>
  api.post('/api/v1/auth/send-code/', { email });

/** 인증코드 확인 */
export const verifyCode = (email, code) =>
  api.post('/api/v1/auth/verify-code/', { email, code });

/** 회원가입 — 성공 시 { access, refresh, user } 반환 */
export const register = (email, name, password, password_confirm) =>
  api.post('/api/v1/auth/register/', {
    email,
    name,
    password,
    password_confirm,
  });

// ── 로그인 / 로그아웃 ─────────────────────────────────────────

/** 로그인 — 성공 시 access·refresh 토큰과 user 정보를 로컬스토리지에 저장 */
export const login = async (email, password) => {
  const res = await api.post('/api/v1/auth/login/', { email, password });
  localStorage.setItem('accessToken', res.data.access);
  localStorage.setItem('refreshToken', res.data.refresh);
  return res;
};

/** 로그아웃 — 로컬스토리지 초기화 */
export const logout = async () => {
  try {
    await api.post('/api/v1/auth/logout/');
  } finally {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('sessionToken');
  }
};

/** 내 프로필 조회 */
export const getMyProfile = () => api.get('/api/v1/auth/me/');
