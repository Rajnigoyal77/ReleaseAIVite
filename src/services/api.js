// import axios from 'axios';

// const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 40000 });

// /** Turn any axios error into a message a user can act on. */
// export function getErrorMessage(err) {
//   if (err?.response?.data?.error?.message) return err.response.data.error.message;
//   if (err?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
//   if (err?.request && !err.response) return 'Cannot reach the server. Check that the API is running and try again.';
//   return err?.message || 'Something went wrong.';
// }

// const data = (p, key) => p.then((r) => (key ? r.data[key] : r.data));

// export const api = {
//   health: () => data(http.get('/health')),
//   sample: () => data(http.get('/releases/sample'), 'sample'),
//   list: () => data(http.get('/releases')),
//   get: (id) => data(http.get(`/releases/${id}`), 'release'),
//   create: (body) => data(http.post('/releases', body), 'release'),
//   update: (id, body) => data(http.put(`/releases/${id}`, body)),
//   remove: (id) => http.delete(`/releases/${id}`),
//   analyze: (id) => data(http.post(`/releases/${id}/analyze`), 'release'),
//   patchStatement: (id, statementId, body) => data(http.patch(`/releases/${id}/statements/${statementId}`, body), 'release'),
//   compare: (id, version, to) => data(http.get(`/releases/${id}/compare/${version}`, { params: to ? { to } : {} }), 'comparison'),
//   finalBrief: (id) => data(http.get(`/releases/${id}/final`), 'brief'),
// };


import axios from 'axios';

// Local par Vite proxy, live par VITE_API_URL ya neeche wala Render URL
const fallback = import.meta.env.DEV ? '' : 'https://releaseai.onrender.com';
const configured = (import.meta.env.VITE_API_URL || fallback).trim().replace(/\/+$/, '').replace(/\/api$/, '');
const http = axios.create({ baseURL: `${configured}/api`, timeout: 90000 });

/** Turn any axios error into a message a user can act on. */
export function getErrorMessage(err) {
  if (err?.response?.data?.error?.message) return err.response.data.error.message;
  if (err?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (err?.request && !err.response) return 'Cannot reach the server. Check that the API is running and try again.';
  return err?.message || 'Something went wrong.';
}

const data = (p, key) => p.then((r) => (key ? r.data[key] : r.data));

export const api = {
  health: () => data(http.get('/health')),
  sample: () => data(http.get('/releases/sample'), 'sample'),
  list: () => data(http.get('/releases')),
  get: (id) => data(http.get(`/releases/${id}`), 'release'),
  create: (body) => data(http.post('/releases', body), 'release'),
  update: (id, body) => data(http.put(`/releases/${id}`, body)),
  remove: (id) => http.delete(`/releases/${id}`),
  analyze: (id) => data(http.post(`/releases/${id}/analyze`), 'release'),
  patchStatement: (id, statementId, body) => data(http.patch(`/releases/${id}/statements/${statementId}`, body), 'release'),
  compare: (id, version, to) => data(http.get(`/releases/${id}/compare/${version}`, { params: to ? { to } : {} }), 'comparison'),
  finalBrief: (id) => data(http.get(`/releases/${id}/final`), 'brief'),
};