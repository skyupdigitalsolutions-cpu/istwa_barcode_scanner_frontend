import { http } from './httpClient.js';

export const listTrash = (params) => http.get('/trash', { params });
export const restoreFromTrash = (id) => http.post(`/trash/${id}/restore`);
export const eraseFromTrash = (id) => http.delete(`/trash/${id}`);
