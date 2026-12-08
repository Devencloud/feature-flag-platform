export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8081";

// A custom fetch function that automatically handles token refreshing
export async function fetchWithAuth(endpoint, options = {}) {
  const token = localStorage.getItem("token");
  
  // Attach the Bearer token
  const headers = {
    ...options.headers,
    ...(token && { "Authorization": `Bearer ${token}` }),
  };

  let response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });

  // If access token is expired (401), try to refresh
  if (response.status === 401) {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) throw new Error("No refresh token available");

    // Call refresh endpoint
    const refreshResponse = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!refreshResponse.ok) {
      // Refresh token is invalid/expired -> force logout
      localStorage.clear();
      window.location.href = "/";
      throw new Error("Session expired. Please log in again.");
    }

    // Get new tokens and save them
        const data = await refreshResponse.json();
    localStorage.setItem("token", data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);
    if (data.name) localStorage.setItem("username", data.name);
    if (data.id) localStorage.setItem("userId", data.id);
    if (data.role) localStorage.setItem("userRole", data.role);

    // Retry the original request with the new token
    headers["Authorization"] = `Bearer ${data.accessToken}`;
    response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
  }

  return response;
}