export const ACCESS_TOKEN_KEY = "tt_access_token";
export const REFRESH_TOKEN_KEY = "tt_refresh_token";
export const TENANT_ID_KEY = "tt_tenant_id";

export type AuthState = {
  access: string;
  refresh: string;
  tenantId?: string;
};

export function setAuth(state: AuthState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCESS_TOKEN_KEY, state.access);
  window.localStorage.setItem(REFRESH_TOKEN_KEY, state.refresh);
  if (state.tenantId) {
    window.localStorage.setItem(TENANT_ID_KEY, state.tenantId);
  }
}

export function getAuth() {
  if (typeof window === "undefined") return null;
  const access = window.localStorage.getItem(ACCESS_TOKEN_KEY);
  const refresh = window.localStorage.getItem(REFRESH_TOKEN_KEY);
  const tenantId = window.localStorage.getItem(TENANT_ID_KEY) ?? undefined;
  if (!access || !refresh) return null;
  return { access, refresh, tenantId };
}

export function clearAuth() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  window.localStorage.removeItem(TENANT_ID_KEY);
}
