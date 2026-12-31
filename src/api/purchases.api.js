import { http, uploadFile } from './httpClient.js';

export const listPurchases = (params) => http.get('/purchases', { params });
export const createPurchase = (values) => http.post('/purchases', values);
export const importPurchases = (rows) => http.post('/purchases/import', { rows }, { timeout: 120000 });
// Reading a photo can take a minute.
export const readReceipt = (file) => uploadFile('/purchases/receipt', 'receipt', file, 110000);
export const receiveReceipt = (values) => http.post('/purchases/receive', values, { timeout: 60000 });
export const removePurchase = (id) => http.delete(`/purchases/${id}`);
