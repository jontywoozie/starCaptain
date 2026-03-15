const API_BASE_URL = "http://127.0.0.1:8000";
const TOKEN_STORAGE_KEY = "orbital-access-token:v1";

export function getStoredToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken() {
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    ...options,
  });

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const message = payload?.detail ?? "Request failed.";
    throw new Error(message);
  }

  return payload;
}

export function login(credentials) {
  return request("/api/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export function getProfile(token) {
  return request("/api/profile", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

