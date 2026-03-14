"use client";

import { useState } from "react";

import { apiFetch } from "@/lib/api";
import { setAuth } from "@/lib/auth";

type SignupResponse = {
  tenant: { id: string; name: string; slug: string };
  user: { id: string; email: string };
  access: string;
  refresh: string;
};

export default function SignupPage() {
  const [tenantName, setTenantName] = useState("");
  const [tenantSlug, setTenantSlug] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload = await apiFetch<SignupResponse>("/api/auth/signup/", {
        method: "POST",
        body: JSON.stringify({
          tenant_name: tenantName,
          tenant_slug: tenantSlug,
          admin_email: email,
          admin_password: password,
        }),
      });

      setAuth({ access: payload.access, refresh: payload.refresh, tenantId: payload.tenant.id });
      window.location.href = "/dashboard";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-6">
      <div className="w-full max-w-lg rounded-3xl border border-black/10 bg-white/80 p-8 shadow-xl">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[var(--ink)]">Create your school</h1>
          <p className="text-sm text-black/60">
            Start with a free workspace and generate your first timetable.
          </p>
        </div>

        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-black/70">School name</label>
              <input
                className="rounded-2xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-black/40"
                value={tenantName}
                onChange={(event) => setTenantName(event.target.value)}
                placeholder="Sunrise High"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-black/70">Workspace slug</label>
              <input
                className="rounded-2xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-black/40"
                value={tenantSlug}
                onChange={(event) => setTenantSlug(event.target.value)}
                placeholder="sunrise-high"
                required
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-black/70">Admin email</label>
            <input
              className="rounded-2xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-black/40"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@sunrise.edu"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-black/70">Admin password</label>
            <input
              className="rounded-2xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-black/40"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Create a strong password"
              required
            />
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            className="rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-100"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}
