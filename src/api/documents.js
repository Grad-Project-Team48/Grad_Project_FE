/**
 * [Grad_Project_FE repo 신규 파일]
 * 파일: src/api/documents.js
 */

import api from './axios';

// ── 대시보드 ──────────────────────────────────────────────────

/** 대시보드 통계 (총 문서 수, 상태별 카운트) */
export const getDashboardStats = () => api.get('/api/v1/documents/dashboard/');

/** 최근 항목 */
export const getRecentDocuments = () => api.get('/api/v1/documents/recent/');

/** 즐겨찾기 목록 */
export const getFavoriteDocuments = () =>
  api.get('/api/v1/documents/favorites/');

// ── 문서 CRUD ─────────────────────────────────────────────────

/** 문서 목록 (필터: status, favorite, search, page) */
export const getDocuments = (params = {}) =>
  api.get('/api/v1/documents/list/', { params });

/** 문서 업로드 (FormData) */
export const uploadDocument = (formData) =>
  api.post('/api/v1/documents/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

// export const uploadDocument = (formData) =>
//   api.post('/api/v1/documents/', formData);

/** 문서 상세 */
export const getDocument = (docId) => api.get(`/api/v1/documents/${docId}/`);

/** 문서 수정 (title, is_favorite) */
export const updateDocument = (docId, data) =>
  api.patch(`/api/v1/documents/${docId}/`, data);

/** 문서 휴지통 이동 */
export const deleteDocument = (docId) =>
  api.delete(`/api/v1/documents/${docId}/`);

/** 문서 다운로드 URL 발급 */
export const getDocumentDownloadUrl = (docId) =>
  api.get(`/api/v1/documents/${docId}/download/`);

// ── 휴지통 ────────────────────────────────────────────────────

/** 휴지통 목록 */
export const getTrash = () => api.get('/api/v1/documents/trash/');

/** 복원 */
export const restoreDocument = (docId) =>
  api.post(`/api/v1/documents/trash/${docId}/restore/`);

/** 영구 삭제 */
export const permanentDeleteDocument = (docId) =>
  api.delete(`/api/v1/documents/trash/${docId}/`);

// ── 탐지 ──────────────────────────────────────────────────────

/** 탐지 시작 (재탐지) */
export const startDetection = (docId) =>
  api.post(`/api/v1/detection/documents/${docId}/start/`);

/** 탐지 작업 목록 */
export const getDetectionJobs = (docId) =>
  api.get(`/api/v1/detection/documents/${docId}/jobs/`);

/** PII 영역 목록 (pageNumber 필터 가능) */
export const getPiiRegions = (jobId, pageNumber = null) =>
  api.get(`/api/v1/detection/jobs/${jobId}/regions/`, {
    params: pageNumber ? { page: pageNumber } : {},
  });

/** PII 영역 수정 */
export const updatePiiRegion = (jobId, regionId, data) =>
  api.patch(`/api/v1/detection/jobs/${jobId}/regions/${regionId}/`, data);

/** PII 영역 삭제 */
export const deletePiiRegion = (jobId, regionId) =>
  api.delete(`/api/v1/detection/jobs/${jobId}/regions/${regionId}/`);

/** PII 영역 수동 추가 */

export const addPiiRegion = (jobId, data) =>
  api.post(`/api/v1/detection/jobs/${jobId}/regions/`, data);

// ── 검수 ──────────────────────────────────────────────────────

/** 내가 검수해야 할 문서 목록 */
export const getMyReviews = () => api.get('/api/v1/reviews/my/');

/** 검수자 배정 */
export const assignReviewer = (docId, reviewerId) =>
  api.post(`/api/v1/reviews/documents/${docId}/reviewers/`, {
    reviewer_id: reviewerId,
  });

/** 검수 결정 (status: 'approved' | 'rejected') */
export const submitReview = (docId, status, comment = '') =>
  api.post(`/api/v1/reviews/documents/${docId}/decision/`, { status, comment });

// 페이지 검수 완료 토글
export const togglePageComplete = (docId, pageNumber) =>
  api.post(`/api/v1/reviews/documents/${docId}/pages/${pageNumber}/complete/`);

// 검수 진행률 조회
export const getReviewProgress = (docId) =>
  api.get(`/api/v1/reviews/documents/${docId}/progress/`);

// ── 내보내기 ──────────────────────────────────────────────────

/** 내보내기 요청 */
export const requestExport = (docId, exportFormat = 'pdf') =>
  api.post(`/api/v1/exports/documents/${docId}/`, {
    export_format: exportFormat,
  });

/** 내보내기 다운로드 URL */
export const getExportDownloadUrl = (jobId) =>
  api.get(`/api/v1/exports/${jobId}/download/`);
