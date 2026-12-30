export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const DEFAULT_TIMEOUT = 30000;

export async function apiFetch(path, options = {}) {
  const url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  const timeoutSignal =
    typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
      ? AbortSignal.timeout(options.timeout || DEFAULT_TIMEOUT)
      : undefined;

  let res;
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(options.headers || {}),
      },
      signal: options.signal ?? timeoutSignal,
      cache: options.cache ?? "no-store",
    });
  } catch (error) {
    const isAbort = error?.name === "TimeoutError" || error?.name === "AbortError";
    const networkError = new Error(
      isAbort
        ? "The server took too long to respond. Please try again."
        : "Could not reach the Hemora server. Check your connection and try again.",
    );
    networkError.status = 0;
    throw networkError;
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status})`);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

export function authHeader(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}
