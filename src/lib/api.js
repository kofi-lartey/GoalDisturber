const API_BASE = (import.meta.env.VITE_API_BASE || 'http://localhost:8765/api/v1').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...options.headers,
  };

  const token = localStorage.getItem('gd_access_token');
  if (token) headers.Authorization = `Bearer ${token}`;

  const doFetch = () =>
    fetch(url, {
      ...options,
      headers,
      credentials: 'include',
      // API responses are per-user; never let the HTTP cache answer (or
      // revalidate) them — a cached 304 has no body for res.json() to parse.
      cache: 'no-store',
    });

  let res = await doFetch();
  if (res.status === 304) res = await doFetch();

  if (res.status === 204) return null;

  let body;
  try {
    body = await res.json();
  } catch {
    body = {};
  }

  if (!res.ok) {
    throw new ApiError(
      res.status,
      body?.error?.code,
      body?.error?.message || `HTTP ${res.status}`,
      body?.error?.details,
    );
  }

  return body;
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body: JSON.stringify(body) }),
  postForm: (path, formData, opts) => request(path, { ...opts, method: 'POST', body: formData }),
  patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body: JSON.stringify(body) }),
  put: (path, body, opts) => request(path, { ...opts, method: 'PUT', body: JSON.stringify(body) }),
  delete: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return request('/settings/avatar', { method: 'POST', body: formData });
  },
  deleteAvatar: () => request('/settings/avatar', { method: 'DELETE' }),
};

export default api;
