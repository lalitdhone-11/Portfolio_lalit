import { apiRequest } from './api';

export async function uploadMedia(file) {
  const formData = new FormData();
  formData.append('file', file);

  const data = await apiRequest('/admin/media', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });
  return data?.asset || null;
}

export async function deleteMedia(id) {
  return apiRequest(`/admin/media/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
}
