import { apiRequest } from './api';

export async function listAdminSkills({ category, isVisible } = {}, { signal } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (typeof isVisible === 'boolean') params.set('isVisible', String(isVisible));

  const query = params.toString();
  const data = await apiRequest(`/admin/skills${query ? `?${query}` : ''}`, {
    credentials: 'include',
    signal,
  });
  return Array.isArray(data?.skills) ? data.skills : [];
}

export async function createSkill(payload) {
  const data = await apiRequest('/admin/skills', {
    method: 'POST',
    body: payload,
    credentials: 'include',
  });
  return data?.skill || null;
}

export async function updateSkill(id, payload) {
  const data = await apiRequest(`/admin/skills/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
    credentials: 'include',
  });
  return data?.skill || null;
}

export async function deleteSkill(id) {
  return apiRequest(`/admin/skills/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
}

export async function reorderSkills(items) {
  const data = await apiRequest('/admin/skills/reorder', {
    method: 'PATCH',
    body: { items },
    credentials: 'include',
  });
  return Array.isArray(data?.skills) ? data.skills : [];
}
