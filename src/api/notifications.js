import api from './axios';

export const getNotifications = (params = {}) =>
  api.get('/api/v1/notifications/', { params });

export const getUnreadCount = () =>
  api.get('/api/v1/notifications/unread-count/');

export const readNotification = (id) =>
  api.post(`/api/v1/notifications/${id}/read/`);

export const readAllNotifications = () =>
  api.post('/api/v1/notifications/read-all/');

export const deleteNotification = (id) =>
  api.delete(`/api/v1/notifications/${id}/`);

export const deleteAllNotifications = () =>
  api.delete('/api/v1/notifications/');
