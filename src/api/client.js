const API_BASE = "http://localhost:5000/api";

export function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiPost(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(body),   // <<<<< MUST BE JSON.STRINGIFY
  });

  const data = await res.json();
  
  if (!res.ok) {
    const error = new Error(data.message || data.error || 'Request failed');
    error.response = { data, status: res.status };
    throw error;
  }

  return data;
}

export async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
  });

  const data = await res.json();
  
  if (!res.ok) {
    const error = new Error(data.message || data.error || 'Request failed');
    error.response = { data, status: res.status };
    throw error;
  }

  return data;
}
