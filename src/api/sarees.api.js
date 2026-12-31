import { withDashes } from '#shared';
import { http, uploadPhoto } from './httpClient.js';

export const listSarees = (params) => http.get('/sarees', { params });
export const getSaree = (id) => http.get(`/sarees/${id}`);
export const findSareeByBarcode = (barcode) => http.get(`/sarees/barcode/${withDashes(barcode)}`);
export const findSareeByBarcodeOnce = (barcode, signal) => http.get(`/sarees/barcode/${withDashes(barcode)}`, { signal });
export const saveSaree = ({ id, values }) =>
  (id ? http.put(`/sarees/${id}`, values) : http.post('/sarees', values));
export const setSareeActive = ({ id, active }) => http.patch(`/sarees/${id}/active`, { active });
export const removeSaree = (id) => http.delete(`/sarees/${id}`);
export const changeStock = ({ id, change }) => http.post(`/sarees/${id}/stock`, { change });
export const uploadSareePhoto = (id, file) => uploadPhoto(`/sarees/${id}/photo`, file);
export const fillMrp = () => http.post('/sarees/fill-mrp');
export const importSarees = (rows) => http.post('/sarees/import', { rows }, { timeout: 120000 });
