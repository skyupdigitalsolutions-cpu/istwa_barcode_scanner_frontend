import axios from 'axios';

export const http = axios.create({ baseURL: '/api', timeout: 20000 });

const listeners = new Set();
export function onSessionEnd(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.data?.code === 'LOGIN_REQUIRED') listeners.forEach((listener) => listener());
    return Promise.reject(error);
  },
);

export function uploadFile(url, field, file, timeout) {
  const body = new FormData();
  body.append(field, file);
  return http.post(url, body, { timeout });
}

export const uploadPhoto = (url, file) => uploadFile(url, 'photo', file, 60000);
