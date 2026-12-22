/**
 * Centralized API client using VITE_API_BASE_URL.
 * Defaults to relative /api (Vite dev proxy & Vercel production rewrites).
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export class ApiClientError extends Error {
  constructor(message, { status = 0, errors = null } = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    credentials = 'same-origin',
    signal,
  } = options;

  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const requestHeaders = { ...headers };

  if (body !== undefined && !isFormData && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      credentials,
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiClientError(
      'Unable to reach the server. Please check your connection and try again.',
      { status: 0 }
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  }

  if (!response.ok) {
    let safeMessage;
    if (response.status === 429) {
      const retryAfter = Number(response.headers.get('retry-after'));
      safeMessage =
        Number.isFinite(retryAfter) && retryAfter > 0
          ? `Too many requests. Please wait ${retryAfter}s and try again.`
          : 'Too many requests. Please wait a moment and try again.';
    } else if (response.status === 413) {
      safeMessage = payload?.message || 'File is too large for upload.';
    } else if (response.status >= 500 && response.status !== 503) {
      safeMessage = 'Something went wrong on the server. Please try again later.';
    } else {
      safeMessage = payload?.message || `Request failed (${response.status})`;
    }

    throw new ApiClientError(safeMessage, {
      status: response.status,
      errors: Array.isArray(payload?.errors) ? payload.errors : null,
    });
  }

  return response.status === 204 ? null : payload;
}
