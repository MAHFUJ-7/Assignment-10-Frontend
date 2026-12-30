import { apiFetch } from "./api";
import { clearAuthCache, getAuthHeaders } from "./auth-token";

export async function authedFetch(path, options = {}) {
  const headers = await getAuthHeaders();
  try {
    return await apiFetch(path, {
      ...options,
      headers: { ...headers, ...(options.headers || {}) },
    });
  } catch (error) {
    if (error?.status === 401) {
      clearAuthCache();
      const freshHeaders = await getAuthHeaders({ force: true });
      if (freshHeaders.Authorization) {
        return apiFetch(path, {
          ...options,
          headers: { ...freshHeaders, ...(options.headers || {}) },
        });
      }
    }
    throw error;
  }
}
