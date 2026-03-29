"use client";

import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "@/lib/api";
import { clearAuth } from "@/lib/auth";

type ScheduleEntry = {
  id: string;
  course_code: string;
  course_title: string;
  class_group: string;
  room_name: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  session_type: string;
  timetable_name: string;
};

type Availability = {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_available: boolean;
};

const dayOptions = [
  { value: 0, label: "Monday" },
  { value: 1, label: "Tuesday" },
  { value: 2, label: "Wednesday" },
  { value: 3, label: "Thursday" },
  { value: 4, label: "Friday" },
  { value: 5, label: "Saturday" },
  { value: 6, label: "Sunday" },
];

export default function LecturerPage() {
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "week">("list");
  const [form, setForm] = useState({
    day_of_week: 0,
    start_time: "08:00",
    end_time: "10:00",
    is_available: true,
  });

  const loadAll = async () => {
    setError(null);
    try {
      const [scheduleData, availabilityData] = await Promise.all([
        apiFetch<ScheduleEntry[]>("/api/timetable-entries/my_schedule/"),
        apiFetch<Availability[]>("/api/lecturer-availability/"),
      ]);
      setSchedule(scheduleData);
      setAvailability(availabilityData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load lecturer data");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const submit = async () => {
    setStatus(null);
    setError(null);
    try {
      await apiFetch("/api/lecturer-availability/", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setStatus("Availability saved.");
      setForm({ day_of_week: 0, start_time: "08:00", end_time: "10:00", is_available: true });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    }
  };

  const removeAvailability = async (id: string) => {
    setStatus(null);
    setError(null);
    try {
      await apiFetch(`/api/lecturer-availability/${id}/`, { method: "DELETE" });
      setStatus("Availability removed.");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const sortedSchedule = useMemo(() => {
    return [...schedule].sort((a, b) => {
      if (a.day_of_week !== b.day_of_week) return a.day_of_week - b.day_of_week;
      return a.start_time.localeCompare(b.start_time);
    });
  }, [schedule]);

  const timeSlots = useMemo(() => {
    const unique = new Set(sortedSchedule.map((entry) => `${entry.start_time}-${entry.end_time}`));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [sortedSchedule]);

  const timeSlotPairs = timeSlots.map((slot) => {
    const [start, end] = slot.split("-");
    return { key: slot, start, end };
  });

  const entriesForSlot = (day: number, slotKey: string) =>
    sortedSchedule.filter(
      (entry) => entry.day_of_week === day && `${entry.start_time}-${entry.end_time}` === slotKey
    );

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-4 rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[var(--accent)]">Lecturer</p>
          <h1 className="text-2xl font-semibold text-[var(--ink)]">My Schedule</h1>
          <p className="text-sm text-black/60">View teaching sessions and manage availability.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
            onClick={loadAll}
          >
            Refresh
          </button>
          <a
            className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
            href="/dashboard"
          >
            Dashboard
          </a>
          <button
            className="rounded-full bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white"
            onClick={() => {
              clearAuth();
              window.location.href = "/login";
            }}
          >
            Log out
          </button>
        </div>
      </header>

      {status ? <p className="text-sm text-[var(--accent-2)]">{status}</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <section className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Upcoming Sessions</h2>
          <div className="flex gap-2">
            <button
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                viewMode === "list"
                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                  : "border-black/10 text-[var(--ink)]"
              }`}
              onClick={() => setViewMode("list")}
            >
              List
            </button>
            <button
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                viewMode === "week"
                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                  : "border-black/10 text-[var(--ink)]"
              }`}
              onClick={() => setViewMode("week")}
            >
              Week
            </button>
          </div>
        </div>
        {viewMode === "list" ? (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-left text-black/60">
                <tr>
                  <th className="py-2">Course</th>
                  <th className="py-2">Class group</th>
                  <th className="py-2">Day</th>
                  <th className="py-2">Time</th>
                  <th className="py-2">Room</th>
                  <th className="py-2">Session type</th>
                  <th className="py-2">Timetable</th>
                </tr>
              </thead>
              <tbody>
                {sortedSchedule.map((entry) => (
                  <tr key={entry.id} className="border-t border-black/5">
                    <td className="py-2">{entry.course_code} - {entry.course_title}</td>
                    <td className="py-2">{entry.class_group}</td>
                    <td className="py-2">{dayOptions[entry.day_of_week]?.label}</td>
                    <td className="py-2">{entry.start_time} - {entry.end_time}</td>
                    <td className="py-2">{entry.room_name}</td>
                    <td className="py-2">
                      <span className="rounded-full bg-[var(--accent-2)]/10 px-2 py-1 text-xs font-semibold text-[var(--accent-2)]">
                        {entry.session_type}
                      </span>
                    </td>
                    <td className="py-2">{entry.timetable_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sortedSchedule.length === 0 ? (
              <p className="mt-4 text-sm text-black/60">No sessions assigned yet.</p>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            {timeSlotPairs.length === 0 ? (
              <p className="text-sm text-black/60">No sessions assigned yet.</p>
            ) : (
              <div className="min-w-[900px]">
                <div className="grid grid-cols-[140px_repeat(7,minmax(140px,1fr))] gap-px rounded-2xl border border-black/10 bg-black/10">
                  <div className="bg-white p-3 text-xs font-semibold text-black/60">Time</div>
                  {dayOptions.map((day) => (
                    <div key={day.value} className="bg-white p-3 text-xs font-semibold text-black/60">
                      {day.label}
                    </div>
                  ))}
                  {timeSlotPairs.map((slot) => (
                    <div key={slot.key} className="contents">
                      <div className="bg-white p-3 text-xs font-semibold">
                        {slot.start} - {slot.end}
                      </div>
                      {dayOptions.map((day) => {
                        const entries = entriesForSlot(day.value, slot.key);
                        return (
                          <div key={`${slot.key}-${day.value}`} className="bg-white p-3 text-xs">
                            {entries.length === 0 ? (
                              <span className="text-black/30">-</span>
                            ) : (
                              <div className="grid gap-2">
                                {entries.map((entry) => (
                                  <div
                                    key={entry.id}
                                    className="rounded-xl border border-black/10 bg-[var(--paper)] px-2 py-1"
                                  >
                                    <p className="font-semibold">{entry.course_code}</p>
                                    <p className="text-[11px] text-black/60">{entry.room_name}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-[var(--ink)]">Availability</h2>
        <div className="mt-4 grid gap-3">
          <select
            className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
            value={form.day_of_week}
            onChange={(e) => setForm({ ...form, day_of_week: Number(e.target.value) })}
          >
            {dayOptions.map((day) => (
              <option key={day.value} value={day.value}>
                {day.label}
              </option>
            ))}
          </select>
          <div className="grid gap-3 md:grid-cols-2">
            <input
              type="time"
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
            />
            <input
              type="time"
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
            />
            Available
          </label>
          <button
            className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
            onClick={submit}
          >
            Add availability
          </button>
        </div>
        <div className="mt-4 grid gap-2">
          {availability.map((slot) => (
            <div
              key={slot.id}
              className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
            >
              <span>
                {dayOptions[slot.day_of_week]?.label} {slot.start_time} - {slot.end_time} ({
                slot.is_available ? "Available" : "Unavailable"})
              </span>
              <button
                className="text-xs font-semibold text-red-600"
                onClick={() => removeAvailability(slot.id)}
              >
                Delete
              </button>
            </div>
          ))}
          {availability.length === 0 ? (
            <p className="text-sm text-black/60">No availability set yet.</p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
