import { http, uploadPhoto } from './httpClient.js';

export const getSettings = () => http.get('/settings');
export const saveSettings = (values) => http.put('/settings', values);
export const uploadSignature = (file) => uploadPhoto('/settings/signature', file);
export const uploadLogo = (file) => uploadPhoto('/settings/logo', file);
