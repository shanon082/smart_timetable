"use client";

import { useState } from "react";

import { apiFetch } from "@/lib/api";
import { setAuth } from "@/lib/auth";

type TokenResponse = {
  access: string;
  refresh: string;
};

type MeResponse = {
  memberships: { tenant_id: string; tenant_name: string; role: string }[];
};

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const tokens = await apiFetch<TokenResponse>("/api/auth/token/", {
        method: "POST",
        body: JSON.stringify({ username: email, password }),
      });
      setAuth({ access: tokens.access, refresh: tokens.refresh });

      const me = await apiFetch<MeResponse>("/api/auth/me/");
      const tenantId = me.memberships[0]?.tenant_id;
      setAuth({ access: tokens.access, refresh: tokens.refresh, tenantId });

      window.location.href = "/dashboard";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-6">
      <div className="w-full max-w-md rounded-3xl border border-black/10 bg-white/80 p-8 shadow-xl">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[var(--ink)]">Welcome back</h1>
          <p className="text-sm text-black/60">Sign in to manage your timetables.</p>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-black/70">Email</label>
            <input
              className="rounded-2xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-black/40"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@school.edu"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-black/70">Password</label>
            <input
              className="rounded-2xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-black/40"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            className="rounded-2xl bg-[var(--ink)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-black"
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-sm text-black/60">
          Need an account?{" "}
          <a className="font-semibold text-[var(--accent)]" href="/signup">
            Create your school
          </a>
        </p>
      </div>
    </div>
  );
}
