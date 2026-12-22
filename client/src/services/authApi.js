import { apiRequest } from './api';

export async function loginAdmin(credentials) {
  const data = await apiRequest('/admin/auth/login', {
    method: 'POST',
    body: credentials,
    credentials: 'include',
  });
  return data?.admin || null;
}

export async function logoutAdmin() {
  return apiRequest('/admin/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
}

export async function getCurrentAdmin({ signal } = {}) {
  const data = await apiRequest('/admin/auth/me', {
    credentials: 'include',
    signal,
  });
  return data?.admin || null;
}
