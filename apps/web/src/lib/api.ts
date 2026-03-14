import { getAuth } from "./auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export async function apiFetch<T>(path: string, options: RequestInit = {}) {
  const auth = getAuth();
  const headers = new Headers(options.headers);
  if (auth?.access) {
    headers.set("Authorization", `Bearer ${auth.access}`);
  }
  if (auth?.tenantId) {
    headers.set("X-Tenant-ID", auth.tenantId);
  }
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof payload === "string" ? payload : payload?.detail || "Request failed";
    throw new Error(message);
  }

  return payload as T;
}
