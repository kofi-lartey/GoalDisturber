export const API_BASE = (import.meta.env.VITE_API_BASE || 'http://localhost:8765/api/v1').replace(/\/+$/, '');

const TOKEN_KEY = 'gd_access_token';

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Access tokens last 15 minutes. Without a refresh-and-retry here, every API
// call made after expiry fails until the next page reload (AuthContext only
// refreshes during init). Single-flight: concurrent 401s share one refresh.
let refreshPromise = null;
function tryRefresh() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          cache: 'no-store',
        });
        if (!res.ok) return false;
        const body = await res.json().catch(() => ({}));
        if (body?.accessToken) {
          localStorage.setItem(TOKEN_KEY, body.accessToken);
          return true;
        }
        return false;
      } catch {
        return false;
      }
    })().finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

function buildHeaders(options) {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...options.headers,
  };
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function send(path, options, retried) {
  const url = `${API_BASE}${path}`;
  const doFetch = () =>
    fetch(url, {
      ...options,
      headers: buildHeaders(options),
      credentials: 'include',
      // API responses are per-user; never let the HTTP cache answer (or
      // revalidate) them — a cached 304 has no body for res.json() to parse.
      cache: 'no-store',
    });

  let res = await doFetch();
  if (res.status === 304) res = await doFetch();

  if (
    res.status === 401 && !retried && !path.startsWith('/auth/') &&
    localStorage.getItem(TOKEN_KEY) && await tryRefresh()
  ) {
    return send(path, options, true);
  }
  return res;
}

async function request(path, options = {}) {
  const res = await send(path, options, false);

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

async function requestBlob(path, options = {}) {
  const res = await send(path, options, false);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body?.error?.code, body?.error?.message || `HTTP ${res.status}`, body?.error?.details);
  }
  return res.blob();
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body: JSON.stringify(body) }),
  postForm: (path, formData, opts) => request(path, { ...opts, method: 'POST', body: formData }),
  patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body: JSON.stringify(body) }),
  put: (path, body, opts) => request(path, { ...opts, method: 'PUT', body: JSON.stringify(body) }),
  delete: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
  getBlob: (path, opts) => requestBlob(path, { ...opts, method: 'GET' }),
  postBlob: (path, body, opts) => requestBlob(path, { ...opts, method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) }),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return request('/settings/avatar', { method: 'POST', body: formData });
  },
  deleteAvatar: () => request('/settings/avatar', { method: 'DELETE' }),
};

// Download an authenticated API file (e.g. an answer-file URL stored as
// `/api/v1/goals/.../files/:id`) with the Authorization header instead of
// putting the JWT in the URL query string.
export async function fetchApiFileBlob(url) {
  const raw = String(url || '');
  let path = raw;
  try {
    path = new URL(raw, API_BASE).pathname;
  } catch { /* keep raw */ }
  if (path.startsWith('/api/v1')) path = path.slice('/api/v1'.length);
  return requestBlob(path, { method: 'GET' });
}

export default api;
