import { http } from './httpClient.js';

export const listPurchases = (params) => http.get('/purchases', { params });
export const createPurchase = (values) => http.post('/purchases', values);
export const importPurchases = (rows) => http.post('/purchases/import', { rows }, { timeout: 120000 });
export const removePurchase = (id) => http.delete(`/purchases/${id}`);
