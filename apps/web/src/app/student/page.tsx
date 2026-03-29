"use client";

import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "@/lib/api";
import { clearAuth } from "@/lib/auth";

type Term = { id: string; name: string };

type Course = { id: string; code: string; title: string };

type Enrollment = { id: string; course: string; term: string; status: string };

type ScheduleEntry = {
  id: string;
  course_code: string;
  course_title: string;
  room_name: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  session_type: string;
  timetable_name: string;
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

export default function StudentPage() {
  const [terms, setTerms] = useState<Term[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const [selectedTerm, setSelectedTerm] = useState<string>("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "week">("list");
  const [form, setForm] = useState({ course: "", term: "" });

  const loadAll = async () => {
    setError(null);
    try {
      const [termData, courseData, enrollmentData] = await Promise.all([
        apiFetch<Term[]>("/api/terms/"),
        apiFetch<Course[]>("/api/courses/"),
        apiFetch<Enrollment[]>("/api/enrollments/"),
      ]);
      setTerms(termData);
      setCourses(courseData);
      setEnrollments(enrollmentData);
      if (!selectedTerm && termData.length > 0) {
        setSelectedTerm(termData[0].id);
        setForm((prev) => ({ ...prev, term: termData[0].id }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load student data");
    }
  };

  const loadSchedule = async (termId: string) => {
    if (!termId) return;
    setError(null);
    try {
      const data = await apiFetch<ScheduleEntry[]>(
        `/api/timetable-entries/student_schedule/?term_id=${termId}`
      );
      setSchedule(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load timetable");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (selectedTerm) {
      loadSchedule(selectedTerm);
    }
  }, [selectedTerm]);

  const enroll = async () => {
    setStatus(null);
    setError(null);
    try {
      await apiFetch("/api/enrollments/", {
        method: "POST",
        body: JSON.stringify({ course: form.course, term: form.term, status: "active" }),
      });
      setStatus("Enrollment saved.");
      await loadAll();
      await loadSchedule(form.term || selectedTerm);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Enrollment failed");
    }
  };

  const drop = async (id: string) => {
    setStatus(null);
    setError(null);
    try {
      await apiFetch(`/api/enrollments/${id}/`, { method: "DELETE" });
      setStatus("Enrollment removed.");
      await loadAll();
      await loadSchedule(selectedTerm);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Drop failed");
    }
  };

  const courseById = Object.fromEntries(courses.map((course) => [course.id, course]));
  const termById = Object.fromEntries(terms.map((term) => [term.id, term]));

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
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[var(--accent)]">Student</p>
          <h1 className="text-2xl font-semibold text-[var(--ink)]">My Timetable</h1>
          <p className="text-sm text-black/60">Enroll in courses and track your schedule.</p>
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
        <h2 className="text-lg font-semibold text-[var(--ink)]">Enroll in courses</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <select
            className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
            value={form.course}
            onChange={(e) => setForm({ ...form, course: e.target.value })}
          >
            <option value="">Select course</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} - {course.title}
              </option>
            ))}
          </select>
          <select
            className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
            value={form.term}
            onChange={(e) => {
              setForm({ ...form, term: e.target.value });
              setSelectedTerm(e.target.value);
            }}
          >
            <option value="">Select term</option>
            {terms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.name}
              </option>
            ))}
          </select>
          <button
            className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
            onClick={enroll}
          >
            Enroll
          </button>
        </div>
        <div className="mt-4 grid gap-2">
          {enrollments.map((enrollment) => (
            <div
              key={enrollment.id}
              className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
            >
              <span>
                {courseById[enrollment.course]?.code ?? "Course"} ({
                termById[enrollment.term]?.name ?? "Term"}) - {enrollment.status}
              </span>
              <button
                className="text-xs font-semibold text-red-600"
                onClick={() => drop(enrollment.id)}
              >
                Drop
              </button>
            </div>
          ))}
          {enrollments.length === 0 ? (
            <p className="text-sm text-black/60">No enrollments yet.</p>
          ) : null}
        </div>
      </section>

      <section className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Weekly timetable</h2>
          <div className="flex flex-wrap gap-2">
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
            >
              {terms.map((term) => (
                <option key={term.id} value={term.id}>
                  {term.name}
                </option>
              ))}
            </select>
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
              <p className="mt-4 text-sm text-black/60">No sessions yet.</p>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            {timeSlotPairs.length === 0 ? (
              <p className="text-sm text-black/60">No sessions yet.</p>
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
    </div>
  );
}
