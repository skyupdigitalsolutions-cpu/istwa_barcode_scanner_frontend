import { http } from './httpClient.js';

export const getReport = (params) => http.get('/reports', { params });
