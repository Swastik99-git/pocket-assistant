// Small helpers every API call uses: base URL, JSON, the client id header, errors.

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const API_URL = import.meta.env.VITE_API_URL ?? ""; // "" = same origin (Vite proxy in dev)

// A random id for THIS browser, created once and kept in localStorage.
// The server uses it to keep each person's chats separate (not real login!).
export function getClientId() {
  let id = localStorage.getItem("pocket-assistant-client-id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("pocket-assistant-client-id", id);
  }
  return id;
}

export function authHeaders() {
  return { "X-Client-Id": getClientId() };
}

export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(API_URL + path, {
    method,
    headers: { ...authHeaders(), ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status, data.details);
  return data;
}
