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

export function uploadPhoto(url, file) {
  const body = new FormData();
  body.append('photo', file);
  return http.post(url, body, { timeout: 60000 });
}
