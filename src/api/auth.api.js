import { http } from './httpClient.js';

export const getCurrentUser = () => http.get('/auth/me');
export const login = (values) => http.post('/auth/login', values);
export const logout = () => http.post('/auth/logout');
export const changePassword = (values) => http.post('/auth/password', values);
export const requestResetCode = (values) => http.post('/auth/forgot-password', values);
export const resetPassword = (values) => http.post('/auth/reset-password', values);
