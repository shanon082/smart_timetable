"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import { clearAuth, getAuth } from "@/lib/auth";

type Timetable = {
  id: string;
  name: string;
  status: string;
  term: string;
};

export default function DashboardPage() {
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadTimetables = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Timetable[]>("/api/timetables/");
      setTimetables(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load timetables");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTimetables();
  }, []);

  const handleGenerate = async (id: string) => {
    setMessage(null);
    setError(null);
    try {
      const result = await apiFetch<{ created: number; skipped: number }>(`/api/timetables/${id}/generate/`, {
        method: "POST",
      });
      setMessage(`Generated ${result.created} sessions, skipped ${result.skipped}.`);
      await loadTimetables();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    }
  };

  const handleLogout = () => {
    clearAuth();
    window.location.href = "/login";
  };

  const auth = getAuth();

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-4 rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[var(--accent)]">
            Workspace
          </p>
          <h1 className="text-2xl font-semibold text-[var(--ink)]">Timetable Dashboard</h1>
          <p className="text-sm text-black/60">Tenant ID: {auth?.tenantId ?? "Not set"}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
            onClick={loadTimetables}
          >
            Refresh
          </button>
          <a
            className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
            href="/admin"
          >
            Admin
          </a>
          <a
            className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
            href="/lecturer"
          >
            Lecturer
          </a>
          <a
            className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
            href="/student"
          >
            Student
          </a>
          <a
            className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
            href="/setup"
          >
            Setup
          </a>
          <button
            className="rounded-full bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white"
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>
      </header>

      <section className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Timetables</h2>
          <a className="text-sm font-semibold text-[var(--accent)]" href="/signup">
            Create new school
          </a>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-black/60">Loading timetables...</p>
        ) : null}
        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        {message ? <p className="mt-4 text-sm text-[var(--accent-2)]">{message}</p> : null}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {timetables.map((table) => (
            <div
              key={table.id}
              className="flex flex-col gap-4 rounded-2xl border border-black/10 bg-white p-5"
            >
              <div>
                <div className="text-lg font-semibold text-[var(--ink)]">{table.name}</div>
                <p className="text-sm text-black/60">Status: {table.status}</p>
              </div>
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={() => handleGenerate(table.id)}
              >
                Generate timetable
              </button>
            </div>
          ))}
        </div>

        {!loading && timetables.length === 0 ? (
          <p className="mt-6 text-sm text-black/60">
            No timetables found. Run the demo seed command to create sample data.
          </p>
        ) : null}
      </section>
    </div>
  );
}
