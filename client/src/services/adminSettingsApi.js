import { apiRequest } from './api';

export async function getAdminSiteSettings({ signal } = {}) {
  const data = await apiRequest('/admin/site-settings', {
    credentials: 'include',
    signal,
  });
  return data?.settings || null;
}

export async function updateAdminSiteSettings(payload) {
  const data = await apiRequest('/admin/site-settings', {
    method: 'PUT',
    body: payload,
    credentials: 'include',
  });
  return data?.settings || null;
}
