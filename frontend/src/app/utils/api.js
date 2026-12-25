const BASE_URL =
  import.meta.env?.VITE_API_URL || "https://finance-flow-7fk1.onrender.com";

function getToken() {
  try {
    return JSON.parse(localStorage.getItem("financeFlowData"))?.user?.token || null;
  } catch {
    return null;
  }
}

async function request(path, options, token) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.message || "The server could not complete this request.");
    error.status = res.status;
    throw error;
  }

  return data;
}

export async function apiFetch(path, options = {}) {
  const token = getToken();

  try {
    return await request(path, options, token);
  } catch (error) {
    // The session ended: clear it and go back to the login page.
    if (error.status === 401 && token) {
      localStorage.removeItem("financeFlowData");
      window.location.assign("/login");
    }
    throw error;
  }
}

export function adminLogin(credentials) {
  return request("/api/admin/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export async function adminFetch(path, options = {}) {
  try {
    return await request(`/api/admin${path}`, options, localStorage.getItem("adminToken"));
  } catch (error) {
    if (error.status === 401) {
      localStorage.removeItem("adminToken");
      window.location.assign("/admin/login");
    }
    throw error;
  }
}
