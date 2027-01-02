import { http } from './httpClient.js';

export const getSettings = () => http.get('/settings');
export const saveSettings = (values) => http.put('/settings', values);
