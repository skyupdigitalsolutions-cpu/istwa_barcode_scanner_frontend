import { http } from './httpClient.js';

export const listNotebooks = () => http.get('/notebooks');
export const createNotebook = (values) => http.post('/notebooks', values);
export const openNotebook = ({ id, code }) => http.post(`/notebooks/${id}/open`, { code });
export const deleteNotebook = ({ id, code }) => http.post(`/notebooks/${id}/delete`, code ? { code } : {});
export const saveNote = ({ id, noteId, ...note }) =>
  (noteId ? http.put(`/notebooks/${id}/notes/${noteId}`, note) : http.post(`/notebooks/${id}/notes`, note));
export const deleteNote = ({ id, noteId, code }) => http.post(`/notebooks/${id}/notes/${noteId}/delete`, { code });
