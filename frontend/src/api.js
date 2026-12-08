
const BASE = import.meta.env.VITE_MGMT_URL;

function clearSession() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("adminEmail");
}

function redirectToLogin() {
  clearSession();
  window.location.assign("/login");
}

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem("refreshToken");

  if (!refreshToken) {
    redirectToLogin();
    throw new Error("Session expired. Please sign in again.");
  }

  try {
    const response = await fetch(`${BASE}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      throw new Error("Refresh token expired or invalid");
    }

    const data = await response.json();

    if (!data.accessToken || !data.refreshToken) {
      throw new Error("Invalid refresh response");
    }

    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);

    return data.accessToken;

  } catch (error) {
    redirectToLogin();
    throw error;
  }
}

async function request(path, options = {}, retry = true) {
  const accessToken = localStorage.getItem("accessToken");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Login and refresh endpoints do not require an access token.
  if (accessToken && path !== "/auth/login" && path !== "/auth/refresh") {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const res = await fetch(BASE + path, {
    ...options,
    headers,
  });

  // Access token expired: refresh it and retry the original request once.
  if (res.status === 401 && retry && path !== "/auth/login" && path !== "/auth/refresh") {
    const newAccessToken = await refreshAccessToken();

    return request(
      path,
      {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${newAccessToken}`,
        },
      },
      false
    );
  }

  if (!res.ok) {
    const messages = {
      400: "Check the fields: the key allows only a-z, 0-9 and _.",
      401: path === "/auth/login"
        ? "Invalid email or password."
        : "Your session has expired. Please sign in again.",
      404: "The requested flag was not found.",
      409: "A flag with this key already exists.",
    };

    throw new Error(messages[res.status] || `Request failed (${res.status})`);
  }

  if (res.status === 204) return null;

  return res.json();
}

// Authentication APIs

export const login = (credentials) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export async function logout() {
  const refreshToken = localStorage.getItem("refreshToken");

  try {
    if (refreshToken) {
      await request("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
      });
    }
  } finally {
    clearSession();
    window.location.assign("/");
  }
}

// Flag APIs

export const getFlags = () => request("/admin/flags");

export const createFlag = (flag) =>
  request("/admin/flags", {
    method: "POST",
    body: JSON.stringify(flag),
  });

export const updateFlag = (flagKey, flag) =>
  request(`/admin/flags/${encodeURIComponent(flagKey)}`, {
    method: "PUT",
    body: JSON.stringify(flag),
  });

export const getArchivedFlags = () =>
  request("/admin/flags/archived");

export const archiveFlag = (flagKey) =>
  request(`/admin/flags/${encodeURIComponent(flagKey)}`, {
    method: "DELETE",
  });

export const restoreFlag = (flagKey) =>
  request(`/admin/flags/${encodeURIComponent(flagKey)}/restore`, {
    method: "POST",
  });
