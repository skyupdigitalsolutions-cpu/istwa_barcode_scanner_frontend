import { http } from './httpClient.js';

export const pairPhone = (address) => http.post('/scanner', { address });
export const disconnectPhone = (id) => http.delete(`/scanner/${id}`);
export const openPhoneEvents = (id, lastId) => new EventSource(`/api/scanner/${id}/events?after=${lastId}`);

export const joinComputer = (code) => http.post('/phone/join', { code });
export const sendPhoneScan = (token, barcode, scanId) =>
  http.post('/phone/scan', { barcode, scan_id: scanId }, { headers: { 'X-Phone-Token': token } });
