const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

class ApiClient {
  constructor() {
    this.token = localStorage.getItem("csv_token") || "";
  }

  setToken(token) {
    this.token = token || "";
    if (token) localStorage.setItem("csv_token", token);
    else localStorage.removeItem("csv_token");
  }

  async request(path, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };

    if (this.token) headers.Authorization = `Bearer ${this.token}`;

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json") ? await response.json() : null;

    if (!response.ok) {
      const message = data?.message || "Request failed";
      throw new Error(message);
    }

    return data;
  }

  register(payload) {
    return this.request("/auth/register", { method: "POST", body: JSON.stringify(payload) });
  }

  login(payload) {
    return this.request("/auth/login", { method: "POST", body: JSON.stringify(payload) });
  }

  me() {
    return this.request("/auth/me");
  }

  listSnippets(params) {
    const query = new URLSearchParams(params);
    return this.request(`/snippets?${query.toString()}`);
  }

  createSnippet(payload) {
    return this.request("/snippets", { method: "POST", body: JSON.stringify(payload) });
  }

  updateSnippet(id, payload) {
    return this.request(`/snippets/${id}`, { method: "PUT", body: JSON.stringify(payload) });
  }

  deleteSnippet(id) {
    return this.request(`/snippets/${id}`, { method: "DELETE" });
  }

  toggleFavorite(id) {
    return this.request(`/snippets/${id}/favorite`, { method: "PATCH" });
  }

  togglePin(id) {
    return this.request(`/snippets/${id}/pin`, { method: "PATCH" });
  }

  toggleShare(id) {
    return this.request(`/snippets/${id}/share`, { method: "PATCH" });
  }

  trackCopy(id) {
    return this.request(`/snippets/${id}/copy`, { method: "POST" });
  }

  versions(id) {
    return this.request(`/snippets/${id}/versions`);
  }

  stats() {
    return this.request("/stats");
  }

  publicSnippet(shareId) {
    return this.request(`/public/snippets/${shareId}`);
  }
}

const api = new ApiClient();
export { API_URL };
export default api;
