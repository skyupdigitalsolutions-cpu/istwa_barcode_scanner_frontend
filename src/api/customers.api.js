import { http } from './httpClient.js';

export const listCustomers = (params) => http.get('/customers', { params });
export const getCustomer = (id) => http.get(`/customers/${id}`);
export const saveCustomer = ({ id, values }) => (id ? http.put(`/customers/${id}`, values) : http.post('/customers', values));
export const removeCustomer = (id) => http.delete(`/customers/${id}`);

export const setCustomerWhatsapp = ({ id, stopped }) => http.put(`/customers/${id}/whatsapp`, { stopped });

export const listFollowUps = (params) => http.get('/follow-ups', { params });
export const saveFollowUp = ({ id, values }) => (id ? http.put(`/follow-ups/${id}`, values) : http.post('/follow-ups', values));
export const setFollowUpDone = ({ id, done }) => http.patch(`/follow-ups/${id}/done`, { done });
