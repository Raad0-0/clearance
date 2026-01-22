const API_BASE = "http://localhost:3000";

function getToken() {
  return localStorage.getItem("authToken") || "";
}

async function request(method, path, body = null) {
  const headers = {};
  const token = getToken();

  if (token) headers["X-Auth-Token"] = token;
  if (body) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }

  return res.json();
}

export const api = {
  get: (path) => request("GET", path),
  post: (path, body) => request("POST", path, body),
  patch: (path, body) => request("PATCH", path, body),
  delete: (path) => request("DELETE", path)
};
