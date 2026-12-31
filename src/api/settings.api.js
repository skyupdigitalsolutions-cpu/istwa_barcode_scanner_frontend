import { http, uploadPhoto } from './httpClient.js';

export const getSettings = () => http.get('/settings');
export const saveSettings = (values) => http.put('/settings', values);
export const uploadSignature = (file) => uploadPhoto('/settings/signature', file);
export const uploadLogo = (file) => uploadPhoto('/settings/logo', file);
export const removeLogo = () => http.delete('/settings/logo');
export const removeSignature = () => http.delete('/settings/signature');
