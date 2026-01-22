const API_BASE = "http://localhost:3000";
const TOKEN_KEY = "authToken";

// ========== API CLIENT (must be defined FIRST) ==========
function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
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

// ========== AUTH FUNCTIONS ==========
export async function login(username, password) {
  const data = await api.post("/api/auth/login", { username, password });
  if (data.token) {
    localStorage.setItem(TOKEN_KEY, data.token);
  }
  return data;
}

export async function logout() {
  try {
    await api.post("/api/auth/logout", {});
  } catch (_) {
    // Ignore errors on logout
  }
  localStorage.removeItem(TOKEN_KEY);
}

export async function getMe() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  
  try {
    const data = await api.get("/api/auth/me");
    return data.user;  // Should include { id, username, role, departmentId, departmentName }
  } catch (err) {
    console.error("getMe error:", err);
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
}

export async function requireAuth(expectedRole) {
  const user = await getMe();
  
  if (!user) {
    localStorage.removeItem(TOKEN_KEY);
    window.location.href = "/login.html";
    return null;
  }
  
  if (expectedRole && user.role !== expectedRole) {
    alert("Unauthorized access");
    localStorage.removeItem(TOKEN_KEY);
    window.location.href = "/login.html";
    return null;
  }
  
  // user should now have: { id, username, role, departmentId, departmentName }
  return user;
}
