import { apiRequest } from './api';

export async function listAdminMessages(
  { status, page = 1, limit = 20 } = {},
  { signal } = {}
) {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.set('status', status);
  if (page) params.set('page', String(page));
  if (limit) params.set('limit', String(limit));

  const query = params.toString();
  const data = await apiRequest(`/admin/messages${query ? `?${query}` : ''}`, {
    credentials: 'include',
    signal,
  });
  return {
    messages: Array.isArray(data?.messages) ? data.messages : [],
    pagination: data?.pagination || { page, limit, total: 0, totalPages: 1 },
  };
}

export async function getAdminMessage(id, { signal } = {}) {
  const data = await apiRequest(`/admin/messages/${encodeURIComponent(id)}`, {
    credentials: 'include',
    signal,
  });
  return data?.message || null;
}

export async function updateMessageStatus(id, status) {
  const data = await apiRequest(`/admin/messages/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status },
    credentials: 'include',
  });
  return data?.message || null;
}

export async function deleteMessage(id) {
  return apiRequest(`/admin/messages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
}
