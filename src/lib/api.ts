export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("access_token");
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}), ...authHeader },
    credentials: "include",
    ...options,
  });
  if (!res.ok) throw new Error(await res.text());
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) return res.json();
  return res.text();
}

export const api = {
  auth: {
    login: async (username: string, password: string) => {
      const form = new URLSearchParams();
      form.append("username", username);
      form.append("password", password);
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form.toString(),
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    signup: (payload: { name: string; email: string; password: string; role?: "estimator" | "reviewer" | "ops" | "admin"; }) =>
      request("/auth/signup", { method: "POST", body: JSON.stringify({ role: "estimator", ...payload }) }),
    me: () => request("/users/me"),
  },
  dashboard: {
    summary: () => request("/dashboard/summary"),
  },
  estimations: {
    list: () => request("/estimations"),
  },
  users: {
    list: () => request("/users"),
    update: (userId: string, updates: Record<string, unknown>) =>
      request(`/users/${userId}`, { method: "PATCH", body: JSON.stringify(updates) }),
  },
  pricing: {
    rates: {
      list: () => request("/pricing/rates"),
      create: (rate: any) => request("/pricing/rates", { method: "POST", body: JSON.stringify(rate) }),
      update: (rateId: string, updates: Record<string, unknown>) =>
        request(`/pricing/rates/${rateId}`, { method: "PUT", body: JSON.stringify(updates) }),
      delete: (rateId: string) => request(`/pricing/rates/${rateId}`, { method: "DELETE" }),
    },
    calc: (estimationId: string) => request("/pricing/calc", { method: "POST", body: JSON.stringify({ estimation_id: estimationId }) }),
  },
  tools: {
    importJson: async (file: File) => {
      const fd = new FormData();
      fd.append("json_file", file);
      const res = await fetch(`${API_URL}/tools/import-json`, { method: "POST", body: fd });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    importAndExcel: async (jsonFile: File) => {
      const fd = new FormData();
      fd.append("json_file", jsonFile);
      const res = await fetch(`${API_URL}/tools/import-and-excel`, { method: "POST", body: fd });
      if (!res.ok) throw new Error(await res.text());
      return res.blob();
    },
  },
};


