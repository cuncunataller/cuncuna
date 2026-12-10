import { api } from './api';

export const mediaService = {
  // `fresh` busts the browser cache (the public endpoint is cacheable) — used by the admin.
  list: (category, { fresh = false } = {}) =>
    api.get('/media', { params: { category, ...(fresh ? { _: Date.now() } : {}) } }).then((r) => r.data.items),
  create: (items) => api.post('/media', items).then((r) => r.data.items),
  update: (id, data) => api.patch(`/media/${id}`, data).then((r) => r.data.item),
  reorder: (ids) => api.patch('/media/reorder', { ids }),
  remove: (id) => api.delete(`/media/${id}`),
  replaceLogo: (data) => api.put('/media/logo', data).then((r) => r.data.item),
};

export const resourcesService = {
  listPublic: () => api.get('/resources').then((r) => r.data.items),
  listAll: () => api.get('/resources/all').then((r) => r.data.items),
  create: (data) => api.post('/resources', data).then((r) => r.data.item),
  update: (id, data) => api.patch(`/resources/${id}`, data).then((r) => r.data.item),
  reorder: (ids) => api.patch('/resources/reorder', { ids }),
  remove: (id) => api.delete(`/resources/${id}`),
};

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data.user),
};

export const locationsService = {
  listPublic: () => api.get('/locations').then((r) => r.data.items),
  listAll: () => api.get('/locations/all').then((r) => r.data.items),
  create: (data) => api.post('/locations', data).then((r) => r.data.item),
  update: (id, data) => api.patch(`/locations/${id}`, data).then((r) => r.data.item),
  reorder: (ids) => api.patch('/locations/reorder', { ids }),
  remove: (id) => api.delete(`/locations/${id}`),
};

export const teamService = {
  listPublic: () => api.get('/team').then((r) => r.data.items),
  listAll: () => api.get('/team/all').then((r) => r.data.items),
  create: (data) => api.post('/team', data).then((r) => r.data.item),
  update: (id, data) => api.patch(`/team/${id}`, data).then((r) => r.data.item),
  reorder: (ids) => api.patch('/team/reorder', { ids }),
  remove: (id) => api.delete(`/team/${id}`),
};
