"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";

type Term = { id: string; name: string };
type Program = { id: string; name: string };
type Course = { id: string; code: string; title: string };
type ClassGroup = { id: string; name: string };
type User = { id: string; email: string; first_name: string; last_name: string; role?: string };
type Room = { id: string; name: string };
type TimeSlot = { id: string; day_of_week: number; start_time: string; end_time: string };
type Timetable = { id: string; name: string; status: string };

const dayOptions = [
  { value: 0, label: "Monday" },
  { value: 1, label: "Tuesday" },
  { value: 2, label: "Wednesday" },
  { value: 3, label: "Thursday" },
  { value: 4, label: "Friday" },
  { value: 5, label: "Saturday" },
  { value: 6, label: "Sunday" },
];

export default function SetupPage() {
  const [terms, setTerms] = useState<Term[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [classGroups, setClassGroups] = useState<ClassGroup[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [timeslots, setTimeslots] = useState<TimeSlot[]>([]);
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [termForm, setTermForm] = useState({ name: "", start_date: "", end_date: "" });
  const [roomForm, setRoomForm] = useState({ name: "", capacity: 60, room_type: "lecture" });
  const [slotForm, setSlotForm] = useState({ day_of_week: 0, start_time: "08:00", end_time: "10:00" });
  const [groupForm, setGroupForm] = useState({ name: "", program: "", year_level: 1, size: 60 });
  const [assignmentForm, setAssignmentForm] = useState({
    course: "",
    instructor: "",
    class_group: "",
    term: "",
    weekly_sessions: 2,
    session_duration_minutes: 120,
  });
  const [timetableForm, setTimetableForm] = useState({ name: "", term: "" });
  const [userForm, setUserForm] = useState({
    email: "",
    first_name: "",
    last_name: "",
    password: "",
    role: "teacher",
  });

  const loadAll = async () => {
    setError(null);
    try {
      const [
        termData,
        programData,
        courseData,
        classGroupData,
        userData,
        roomData,
        timeslotData,
        timetableData,
      ] = await Promise.all([
        apiFetch<Term[]>("/api/terms/"),
        apiFetch<Program[]>("/api/programs/"),
        apiFetch<Course[]>("/api/courses/"),
        apiFetch<ClassGroup[]>("/api/class-groups/"),
        apiFetch<User[]>("/api/tenant-users/"),
        apiFetch<Room[]>("/api/rooms/"),
        apiFetch<TimeSlot[]>("/api/timeslots/"),
        apiFetch<Timetable[]>("/api/timetables/"),
      ]);
      setTerms(termData);
      setPrograms(programData);
      setCourses(courseData);
      setClassGroups(classGroupData);
      setUsers(userData);
      setRooms(roomData);
      setTimeslots(timeslotData);
      setTimetables(timetableData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load setup data");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const submit = async (label: string, fn: () => Promise<void>) => {
    setStatus(null);
    setError(null);
    try {
      await fn();
      setStatus(`${label} created.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[var(--accent)]">Setup</p>
        <h1 className="text-3xl font-semibold text-[var(--ink)]">Build your timetable inputs</h1>
        <p className="text-sm text-black/60">
          Fill these sections once, then generate timetables on the dashboard.
        </p>
      </header>

      {status ? <p className="text-sm text-[var(--accent-2)]">{status}</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Create term</h2>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Term name"
              value={termForm.name}
              onChange={(e) => setTermForm({ ...termForm, name: e.target.value })}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <input
                type="date"
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={termForm.start_date}
                onChange={(e) => setTermForm({ ...termForm, start_date: e.target.value })}
              />
              <input
                type="date"
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={termForm.end_date}
                onChange={(e) => setTermForm({ ...termForm, end_date: e.target.value })}
              />
            </div>
            <button
              className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
              onClick={() =>
                submit("Term", async () => {
                  await apiFetch("/api/terms/", {
                    method: "POST",
                    body: JSON.stringify({
                      name: termForm.name,
                      start_date: termForm.start_date,
                      end_date: termForm.end_date,
                      is_active: true,
                    }),
                  });
                  setTermForm({ name: "", start_date: "", end_date: "" });
                })
              }
            >
              Add term
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Create room</h2>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Room name"
              value={roomForm.name}
              onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <input
                type="number"
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={roomForm.capacity}
                onChange={(e) => setRoomForm({ ...roomForm, capacity: Number(e.target.value) })}
              />
              <select
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={roomForm.room_type}
                onChange={(e) => setRoomForm({ ...roomForm, room_type: e.target.value })}
              >
                <option value="lecture">Lecture hall</option>
                <option value="lab">Lab</option>
                <option value="seminar">Seminar</option>
                <option value="other">Other</option>
              </select>
            </div>
            <button
              className="rounded-2xl bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white"
              onClick={() =>
                submit("Room", async () => {
                  await apiFetch("/api/rooms/", {
                    method: "POST",
                    body: JSON.stringify(roomForm),
                  });
                  setRoomForm({ name: "", capacity: 60, room_type: "lecture" });
                })
              }
            >
              Add room
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Create timeslot</h2>
          <div className="mt-4 grid gap-3">
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={slotForm.day_of_week}
              onChange={(e) => setSlotForm({ ...slotForm, day_of_week: Number(e.target.value) })}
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
                value={slotForm.start_time}
                onChange={(e) => setSlotForm({ ...slotForm, start_time: e.target.value })}
              />
              <input
                type="time"
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={slotForm.end_time}
                onChange={(e) => setSlotForm({ ...slotForm, end_time: e.target.value })}
              />
            </div>
            <button
              className="rounded-2xl bg-[var(--accent-2)] px-4 py-2 text-sm font-semibold text-white"
              onClick={() =>
                submit("Timeslot", async () => {
                  await apiFetch("/api/timeslots/", {
                    method: "POST",
                    body: JSON.stringify(slotForm),
                  });
                })
              }
            >
              Add timeslot
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Create class group</h2>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Group name"
              value={groupForm.name}
              onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
            />
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={groupForm.program}
              onChange={(e) => setGroupForm({ ...groupForm, program: e.target.value })}
            >
              <option value="">Select program</option>
              {programs.map((program) => (
                <option key={program.id} value={program.id}>
                  {program.name}
                </option>
              ))}
            </select>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                type="number"
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={groupForm.year_level}
                onChange={(e) => setGroupForm({ ...groupForm, year_level: Number(e.target.value) })}
              />
              <input
                type="number"
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={groupForm.size}
                onChange={(e) => setGroupForm({ ...groupForm, size: Number(e.target.value) })}
              />
            </div>
            <button
              className="rounded-2xl bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white"
              onClick={() =>
                submit("Class group", async () => {
                  await apiFetch("/api/class-groups/", {
                    method: "POST",
                    body: JSON.stringify(groupForm),
                  });
                  setGroupForm({ name: "", program: "", year_level: 1, size: 60 });
                })
              }
            >
              Add class group
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Assign teacher</h2>
          <div className="mt-4 grid gap-3">
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={assignmentForm.course}
              onChange={(e) => setAssignmentForm({ ...assignmentForm, course: e.target.value })}
            >
              <option value="">Select course</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} · {course.title}
                </option>
              ))}
            </select>
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={assignmentForm.instructor}
              onChange={(e) => setAssignmentForm({ ...assignmentForm, instructor: e.target.value })}
            >
              <option value="">Select instructor</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.first_name} {user.last_name} ({user.email})
                </option>
              ))}
            </select>
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={assignmentForm.class_group}
              onChange={(e) => setAssignmentForm({ ...assignmentForm, class_group: e.target.value })}
            >
              <option value="">Select class group</option>
              {classGroups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={assignmentForm.term}
              onChange={(e) => setAssignmentForm({ ...assignmentForm, term: e.target.value })}
            >
              <option value="">Select term</option>
              {terms.map((term) => (
                <option key={term.id} value={term.id}>
                  {term.name}
                </option>
              ))}
            </select>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                type="number"
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={assignmentForm.weekly_sessions}
                onChange={(e) =>
                  setAssignmentForm({ ...assignmentForm, weekly_sessions: Number(e.target.value) })
                }
              />
              <input
                type="number"
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={assignmentForm.session_duration_minutes}
                onChange={(e) =>
                  setAssignmentForm({
                    ...assignmentForm,
                    session_duration_minutes: Number(e.target.value),
                  })
                }
              />
            </div>
            <button
              className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
              onClick={() =>
                submit("Teaching assignment", async () => {
                  await apiFetch("/api/teaching-assignments/", {
                    method: "POST",
                    body: JSON.stringify(assignmentForm),
                  });
                })
              }
            >
              Add assignment
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Create timetable</h2>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Timetable name"
              value={timetableForm.name}
              onChange={(e) => setTimetableForm({ ...timetableForm, name: e.target.value })}
            />
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={timetableForm.term}
              onChange={(e) => setTimetableForm({ ...timetableForm, term: e.target.value })}
            >
              <option value="">Select term</option>
              {terms.map((term) => (
                <option key={term.id} value={term.id}>
                  {term.name}
                </option>
              ))}
            </select>
            <button
              className="rounded-2xl bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white"
              onClick={() =>
                submit("Timetable", async () => {
                  await apiFetch("/api/timetables/", {
                    method: "POST",
                    body: JSON.stringify(timetableForm),
                  });
                  setTimetableForm({ name: "", term: "" });
                })
              }
            >
              Add timetable
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Create user</h2>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Email"
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                placeholder="First name"
                value={userForm.first_name}
                onChange={(e) => setUserForm({ ...userForm, first_name: e.target.value })}
              />
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                placeholder="Last name"
                value={userForm.last_name}
                onChange={(e) => setUserForm({ ...userForm, last_name: e.target.value })}
              />
            </div>
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Password"
              type="password"
              value={userForm.password}
              onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
            />
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={userForm.role}
              onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
            >
              <option value="teacher">Teacher</option>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
              <option value="student">Student</option>
            </select>
            <button
              className="rounded-2xl bg-[var(--accent-2)] px-4 py-2 text-sm font-semibold text-white"
              onClick={() =>
                submit("User", async () => {
                  await apiFetch("/api/tenant-users/", {
                    method: "POST",
                    body: JSON.stringify(userForm),
                  });
                  setUserForm({ email: "", first_name: "", last_name: "", password: "", role: "teacher" });
                })
              }
            >
              Add user
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Current users</h2>
          <div className="mt-4 grid gap-3">
            {users.map((user) => (
              <div key={user.id} className="rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm">
                <div className="font-semibold text-[var(--ink)]">
                  {user.first_name} {user.last_name}
                </div>
                <div className="text-black/60">
                  {user.email} · {user.role ?? "member"}
                </div>
              </div>
            ))}
            {users.length === 0 ? (
              <p className="text-sm text-black/60">No users yet. Create one above.</p>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
