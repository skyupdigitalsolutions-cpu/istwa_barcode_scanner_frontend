import { http } from './httpClient.js';

export const listInvoices = (params) => http.get('/invoices', { params });
export const getInvoice = (id) => http.get(`/invoices/${id}`);
export const createInvoice = (values) => http.post('/invoices', values);
export const addPayment = ({ id, payment }) => http.post(`/invoices/${id}/payments`, payment);
export const cancelInvoice = ({ id, reason }) => http.post(`/invoices/${id}/cancel`, { reason });
export const changeInvoiceCustomer = ({ id, customer }) => http.put(`/invoices/${id}/customer`, customer);
