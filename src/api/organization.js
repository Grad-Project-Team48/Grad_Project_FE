import api from './axios';
// ── 조직 ──────────────────────────────────────────────────────

/** 내가 속한 팀 목록 */
export const getMyOrganizations = () => api.get('/api/v1/organizations/my/');

/** 활성 팀 전환 */
export const switchOrganization = (orgId) =>
  api.post(`/api/v1/organizations/${orgId}/switch/`);

/** 팀원 목록 */
export const getOrgMembers = (orgId) =>
  api.get(`/api/v1/organizations/${orgId}/members/`);

/** 팀 생성 */
export const createOrganization = (name) =>
  api.post('/api/v1/organizations/', { name });

/** 팀원 초대 */
export const inviteMember = (orgId, email) =>
  api.post(`/api/v1/organizations/${orgId}/invite/`, { email });

/** 초대 정보 확인 */
export const getInvitation = (token) =>
  api.get(`/api/v1/organizations/invitations/${token}/`);

/** 초대 수락 */
export const acceptInvitation = (token) =>
  api.post(`/api/v1/organizations/invitations/${token}/accept/`);

/** 팀원 강퇴 */
export const removeMember = (orgId, userId) =>
  api.delete(`/api/v1/organizations/${orgId}/members/${userId}/`);
