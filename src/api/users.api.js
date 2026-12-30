import { http } from './httpClient.js';

export const listUsers = () => http.get('/users');
export const saveUser = ({ id, values }) =>
  (id ? http.put(`/users/${id}`, values) : http.post('/users', values));
