"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import { clearAuth } from "@/lib/auth";

type Department = { id: string; name: string; code?: string };
type Program = { id: string; name: string; code?: string; department: string };
type Course = {
  id: string;
  code: string;
  title: string;
  department: string;
  program?: string | null;
  semester: number;
  year_level: number;
  course_type: string;
  is_common_course: boolean;
  hours_per_week: number;
  lecture_hours: number;
  practical_hours: number;
  tutorial_hours: number;
  color_code: string;
};
type Term = { id: string; name: string };
type Room = { id: string; name: string; capacity: number; room_type: string };
type TimeSlot = { id: string; day_of_week: number; start_time: string; end_time: string };
type ClassGroup = { id: string; name: string; program: string; year_level: number; size: number };
type User = { id: string; email: string; first_name: string; last_name: string; role?: string };
type Assignment = {
  id: string;
  course: string;
  instructor: string;
  class_group: string;
  term: string;
  weekly_sessions: number;
  session_duration_minutes: number;
  session_type: string;
};
type Timetable = { id: string; name: string; status: string; term: string };
type CourseDepartment = { id: string; course: string; department: string };
type CourseInstructor = { id: string; course: string; instructor: string; role: string };
type RetakerGroup = { id: string; course: string; term: string; name: string; size: number };
type Membership = { id: string; user: string; role: string; is_active: boolean };

const dayOptions = [
  { value: 0, label: "Monday" },
  { value: 1, label: "Tuesday" },
  { value: 2, label: "Wednesday" },
  { value: 3, label: "Thursday" },
  { value: 4, label: "Friday" },
  { value: 5, label: "Saturday" },
  { value: 6, label: "Sunday" },
];

export default function AdminPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [timeslots, setTimeslots] = useState<TimeSlot[]>([]);
  const [classGroups, setClassGroups] = useState<ClassGroup[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [courseDepartments, setCourseDepartments] = useState<CourseDepartment[]>([]);
  const [courseInstructors, setCourseInstructors] = useState<CourseInstructor[]>([]);
  const [retakerGroups, setRetakerGroups] = useState<RetakerGroup[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedTerm, setSelectedTerm] = useState("");

  const initialDepartmentForm = { name: "", code: "" };
  const initialProgramForm = { name: "", code: "", department: "" };
  const initialCourseForm = {
    code: "",
    title: "",
    department: "",
    program: "",
    credit_units: 3,
    semester: 1,
    year_level: 1,
    course_type: "core",
    is_common_course: false,
    hours_per_week: 3,
    lecture_hours: 2,
    practical_hours: 0,
    tutorial_hours: 0,
    color_code: "#3b82f6",
  };
  const initialTermForm = { name: "", start_date: "", end_date: "" };
  const initialRoomForm = { name: "", capacity: 60, room_type: "lecture" };
  const initialSlotForm = { day_of_week: 0, start_time: "08:00", end_time: "10:00" };
  const initialGroupForm = { name: "", program: "", year_level: 1, size: 60 };
  const initialAssignmentForm = {
    course: "",
    instructor: "",
    class_group: "",
    term: "",
    weekly_sessions: 2,
    session_duration_minutes: 120,
    session_type: "lecture",
  };
  const initialCourseDepartmentForm = { course: "", department: "" };
  const initialCourseInstructorForm = { course: "", instructor: "", role: "primary" };
  const initialRetakerGroupForm = { course: "", term: "", name: "", size: 0 };
  const initialTimetableForm = { name: "", term: "" };
  const initialUserForm = {
    email: "",
    first_name: "",
    last_name: "",
    password: "",
    role: "teacher",
  };
  const initialMembershipForm = { role: "teacher", is_active: true };

  const [departmentForm, setDepartmentForm] = useState(initialDepartmentForm);
  const [programForm, setProgramForm] = useState(initialProgramForm);
  const [courseForm, setCourseForm] = useState(initialCourseForm);
  const [termForm, setTermForm] = useState(initialTermForm);
  const [roomForm, setRoomForm] = useState(initialRoomForm);
  const [slotForm, setSlotForm] = useState(initialSlotForm);
  const [groupForm, setGroupForm] = useState(initialGroupForm);
  const [assignmentForm, setAssignmentForm] = useState(initialAssignmentForm);
  const [courseDepartmentForm, setCourseDepartmentForm] = useState(initialCourseDepartmentForm);
  const [courseInstructorForm, setCourseInstructorForm] = useState(initialCourseInstructorForm);
  const [retakerGroupForm, setRetakerGroupForm] = useState(initialRetakerGroupForm);
  const [timetableForm, setTimetableForm] = useState(initialTimetableForm);
  const [userForm, setUserForm] = useState(initialUserForm);
  const [membershipForm, setMembershipForm] = useState(initialMembershipForm);
  const [membershipLabel, setMembershipLabel] = useState("");

  const [editingDepartmentId, setEditingDepartmentId] = useState<string | null>(null);
  const [editingProgramId, setEditingProgramId] = useState<string | null>(null);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [editingTermId, setEditingTermId] = useState<string | null>(null);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingAssignmentId, setEditingAssignmentId] = useState<string | null>(null);
  const [editingTimetableId, setEditingTimetableId] = useState<string | null>(null);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingCourseDepartmentId, setEditingCourseDepartmentId] = useState<string | null>(null);
  const [editingCourseInstructorId, setEditingCourseInstructorId] = useState<string | null>(null);
  const [editingRetakerGroupId, setEditingRetakerGroupId] = useState<string | null>(null);
  const [editingMembershipId, setEditingMembershipId] = useState<string | null>(null);

  const loadAll = async () => {
    setError(null);
    try {
      const [
        departmentData,
        programData,
        courseData,
        termData,
        roomData,
        timeslotData,
        classGroupData,
        userData,
        assignmentData,
        timetableData,
        courseDepartmentData,
        courseInstructorData,
        retakerGroupData,
        membershipData,
      ] = await Promise.all([
        apiFetch<Department[]>("/api/departments/"),
        apiFetch<Program[]>("/api/programs/"),
        apiFetch<Course[]>("/api/courses/"),
        apiFetch<Term[]>("/api/terms/"),
        apiFetch<Room[]>("/api/rooms/"),
        apiFetch<TimeSlot[]>("/api/timeslots/"),
        apiFetch<ClassGroup[]>("/api/class-groups/"),
        apiFetch<User[]>("/api/tenant-users/"),
        apiFetch<Assignment[]>("/api/teaching-assignments/"),
        apiFetch<Timetable[]>("/api/timetables/"),
        apiFetch<CourseDepartment[]>("/api/course-departments/"),
        apiFetch<CourseInstructor[]>("/api/course-instructors/"),
        apiFetch<RetakerGroup[]>("/api/retaker-groups/"),
        apiFetch<Membership[]>("/api/memberships/"),
      ]);
      setDepartments(departmentData);
      setPrograms(programData);
      setCourses(courseData);
      setTerms(termData);
      setRooms(roomData);
      setTimeslots(timeslotData);
      setClassGroups(classGroupData);
      setUsers(userData);
      setAssignments(assignmentData);
      setTimetables(timetableData);
      setCourseDepartments(courseDepartmentData);
      setCourseInstructors(courseInstructorData);
      setRetakerGroups(retakerGroupData);
      setMemberships(membershipData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const remove = async (label: string, path: string) => {
    setStatus(null);
    setError(null);
    try {
      await apiFetch(path, { method: "DELETE" });
      setStatus(`${label} deleted.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const queryLower = query.trim().toLowerCase();
  const matches = (value: string) => !queryLower || value.toLowerCase().includes(queryLower);

  const departmentById = Object.fromEntries(departments.map((dept) => [dept.id, dept]));
  const programById = Object.fromEntries(programs.map((program) => [program.id, program]));
  const courseById = Object.fromEntries(courses.map((course) => [course.id, course]));
  const termById = Object.fromEntries(terms.map((term) => [term.id, term]));
  const userById = Object.fromEntries(users.map((user) => [user.id, user]));
  const classGroupById = Object.fromEntries(classGroups.map((group) => [group.id, group]));

  const matchesDepartment = (departmentId?: string | null) =>
    !selectedDepartment || departmentId === selectedDepartment;
  const matchesTerm = (termId?: string | null) => !selectedTerm || termId === selectedTerm;
  const matchesCourseDepartment = (courseId?: string | null) => {
    if (!selectedDepartment || !courseId) return true;
    return courseById[courseId]?.department === selectedDepartment;
  };

  const filteredDepartments = departments.filter((dept) => matches(`${dept.name} ${dept.code ?? ""}`));
  const filteredPrograms = programs.filter(
    (program) =>
      matches(`${program.name} ${program.code ?? ""}`) && matchesDepartment(program.department)
  );
  const filteredCourses = courses.filter(
    (course) => matches(`${course.code} ${course.title}`) && matchesDepartment(course.department)
  );
  const filteredTerms = terms.filter((term) => matches(term.name));
  const filteredRooms = rooms.filter((room) => matches(`${room.name} ${room.room_type}`));
  const filteredTimeslots = timeslots.filter((slot) =>
    matches(`${dayOptions[slot.day_of_week]?.label ?? "Day"} ${slot.start_time} ${slot.end_time}`)
  );
  const filteredClassGroups = classGroups.filter(
    (group) =>
      matches(`${group.name} ${programById[group.program]?.name ?? ""}`) &&
      matchesDepartment(programById[group.program]?.department)
  );
  const filteredUsers = users.filter((user) =>
    matches(`${user.first_name} ${user.last_name} ${user.email} ${user.role ?? ""}`)
  );
  const filteredAssignments = assignments.filter(
    (assignment) =>
      matches(
        `${courseById[assignment.course]?.code ?? ""} ${courseById[assignment.course]?.title ?? ""} ${
          userById[assignment.instructor]?.first_name ?? ""
        } ${userById[assignment.instructor]?.last_name ?? ""} ${
          classGroupById[assignment.class_group]?.name ?? ""
        }`
      ) &&
      matchesCourseDepartment(assignment.course) &&
      matchesTerm(assignment.term)
  );
  const filteredTimetables = timetables.filter(
    (table) => matches(`${table.name} ${table.status}`) && matchesTerm(table.term)
  );
  const filteredCourseDepartments = courseDepartments.filter((link) => {
    const courseDept = courseById[link.course]?.department;
    const matchesDept =
      !selectedDepartment || link.department === selectedDepartment || courseDept === selectedDepartment;
    return (
      matches(`${courseById[link.course]?.code ?? ""} ${departmentById[link.department]?.name ?? ""}`) &&
      matchesDept
    );
  });
  const filteredCourseInstructors = courseInstructors.filter(
    (link) =>
      matches(
        `${courseById[link.course]?.code ?? ""} ${userById[link.instructor]?.first_name ?? ""} ${
          userById[link.instructor]?.last_name ?? ""
        } ${link.role}`
      ) && matchesCourseDepartment(link.course)
  );
  const filteredRetakerGroups = retakerGroups.filter(
    (group) =>
      matches(
        `${group.name} ${courseById[group.course]?.code ?? ""} ${termById[group.term]?.name ?? ""}`
      ) &&
      matchesCourseDepartment(group.course) &&
      matchesTerm(group.term)
  );
  const filteredMemberships = memberships.filter((membership) => matches(membership.user));

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-4 rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[var(--accent)]">Admin</p>
          <h1 className="text-2xl font-semibold text-[var(--ink)]">Academic Master Data</h1>
          <p className="text-sm text-black/60">Create departments, programs, courses, and schedules.</p>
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

      <div className="grid gap-3 rounded-3xl border border-black/10 bg-white/80 p-4 shadow-sm md:grid-cols-3">
        <input
          className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
          placeholder="Search in lists (courses, rooms, users, etc.)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
          value={selectedDepartment}
          onChange={(e) => setSelectedDepartment(e.target.value)}
        >
          <option value="">Filter by department</option>
          {departments.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.name}
            </option>
          ))}
        </select>
        <select
          className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
          value={selectedTerm}
          onChange={(e) => setSelectedTerm(e.target.value)}
        >
          <option value="">Filter by term</option>
          {terms.map((term) => (
            <option key={term.id} value={term.id}>
              {term.name}
            </option>
          ))}
        </select>
      </div>

      {status ? <p className="text-sm text-[var(--accent-2)]">{status}</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Departments</h2>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Department name"
              value={departmentForm.name}
              onChange={(e) => setDepartmentForm({ ...departmentForm, name: e.target.value })}
            />
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Code"
              value={departmentForm.code}
              onChange={(e) => setDepartmentForm({ ...departmentForm, code: e.target.value })}
            />
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  try {
                    if (editingDepartmentId) {
                      await apiFetch(`/api/departments/${editingDepartmentId}/`, {
                        method: "PUT",
                        body: JSON.stringify(departmentForm),
                      });
                      setEditingDepartmentId(null);
                    } else {
                      await apiFetch("/api/departments/", {
                        method: "POST",
                        body: JSON.stringify(departmentForm),
                      });
                    }
                    setDepartmentForm(initialDepartmentForm);
                    setStatus("Department saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingDepartmentId ? "Update department" : "Add department"}
              </button>
              {editingDepartmentId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingDepartmentId(null);
                    setDepartmentForm(initialDepartmentForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredDepartments.map((dept) => (
              <div
                key={dept.id}
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <span>
                  {dept.name} {dept.code ? `(${dept.code})` : ""}
                </span>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingDepartmentId(dept.id);
                      setDepartmentForm({ name: dept.name, code: dept.code ?? "" });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600"
                    onClick={() => remove("Department", `/api/departments/${dept.id}/`)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {filteredDepartments.length === 0 ? (
              <p className="text-sm text-black/60">
                {departments.length ? "No matches found." : "No departments yet."}
              </p>
            ) : null}
          </div>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Programs</h2>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Program name"
              value={programForm.name}
              onChange={(e) => setProgramForm({ ...programForm, name: e.target.value })}
            />
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Code"
              value={programForm.code}
              onChange={(e) => setProgramForm({ ...programForm, code: e.target.value })}
            />
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={programForm.department}
              onChange={(e) => setProgramForm({ ...programForm, department: e.target.value })}
            >
              <option value="">Select department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  try {
                    if (editingProgramId) {
                      await apiFetch(`/api/programs/${editingProgramId}/`, {
                        method: "PUT",
                        body: JSON.stringify(programForm),
                      });
                      setEditingProgramId(null);
                    } else {
                      await apiFetch("/api/programs/", {
                        method: "POST",
                        body: JSON.stringify(programForm),
                      });
                    }
                    setProgramForm(initialProgramForm);
                    setStatus("Program saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingProgramId ? "Update program" : "Add program"}
              </button>
              {editingProgramId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingProgramId(null);
                    setProgramForm(initialProgramForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredPrograms.map((program) => (
              <div
                key={program.id}
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <span>{program.name}</span>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingProgramId(program.id);
                      setProgramForm({
                        name: program.name,
                        code: program.code ?? "",
                        department: program.department,
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600"
                    onClick={() => remove("Program", `/api/programs/${program.id}/`)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {filteredPrograms.length === 0 ? (
              <p className="text-sm text-black/60">
                {programs.length ? "No matches found." : "No programs yet."}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-6">
        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Courses</h2>
          <div className="mt-4 grid gap-3">
            <div className="grid gap-3 md:grid-cols-2">
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                placeholder="Course code"
                value={courseForm.code}
                onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
              />
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                placeholder="Course title"
                value={courseForm.title}
                onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <select
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={courseForm.department}
                onChange={(e) => setCourseForm({ ...courseForm, department: e.target.value })}
              >
                <option value="">Select department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
              <select
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={courseForm.program}
                onChange={(e) => setCourseForm({ ...courseForm, program: e.target.value })}
              >
                <option value="">Optional program</option>
                {programs.map((program) => (
                  <option key={program.id} value={program.id}>
                    {program.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="number"
                min={1}
                placeholder="Semester"
                value={courseForm.semester}
                onChange={(e) => setCourseForm({ ...courseForm, semester: Number(e.target.value) })}
              />
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="number"
                min={1}
                placeholder="Year level"
                value={courseForm.year_level}
                onChange={(e) => setCourseForm({ ...courseForm, year_level: Number(e.target.value) })}
              />
              <select
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={courseForm.course_type}
                onChange={(e) => setCourseForm({ ...courseForm, course_type: e.target.value })}
              >
                <option value="core">Core</option>
                <option value="elective">Elective</option>
              </select>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="number"
                min={1}
                placeholder="Credit units"
                value={courseForm.credit_units}
                onChange={(e) => setCourseForm({ ...courseForm, credit_units: Number(e.target.value) })}
              />
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="number"
                min={0}
                placeholder="Hours per week"
                value={courseForm.hours_per_week}
                onChange={(e) => setCourseForm({ ...courseForm, hours_per_week: Number(e.target.value) })}
              />
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="number"
                min={0}
                placeholder="Lecture hours"
                value={courseForm.lecture_hours}
                onChange={(e) => setCourseForm({ ...courseForm, lecture_hours: Number(e.target.value) })}
              />
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="number"
                min={0}
                placeholder="Practical hours"
                value={courseForm.practical_hours}
                onChange={(e) => setCourseForm({ ...courseForm, practical_hours: Number(e.target.value) })}
              />
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="number"
                min={0}
                placeholder="Tutorial hours"
                value={courseForm.tutorial_hours}
                onChange={(e) => setCourseForm({ ...courseForm, tutorial_hours: Number(e.target.value) })}
              />
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="color"
                value={courseForm.color_code}
                onChange={(e) => setCourseForm({ ...courseForm, color_code: e.target.value })}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={courseForm.is_common_course}
                onChange={(e) => setCourseForm({ ...courseForm, is_common_course: e.target.checked })}
              />
              Common course
            </label>
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  const payload = { ...courseForm, program: courseForm.program || null };
                  try {
                    if (editingCourseId) {
                      await apiFetch(`/api/courses/${editingCourseId}/`, {
                        method: "PUT",
                        body: JSON.stringify(payload),
                      });
                      setEditingCourseId(null);
                    } else {
                      await apiFetch("/api/courses/", {
                        method: "POST",
                        body: JSON.stringify(payload),
                      });
                    }
                    setCourseForm(initialCourseForm);
                    setStatus("Course saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingCourseId ? "Update course" : "Add course"}
              </button>
              {editingCourseId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingCourseId(null);
                    setCourseForm(initialCourseForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold">{course.code} - {course.title}</p>
                  <p className="text-xs text-black/60">
                    {departmentById[course.department]?.name ?? ""}
                    {course.program ? ` - ${programById[course.program]?.name ?? ""}` : ""}
                    {` - Y${course.year_level} S${course.semester}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      const courseWithCredits = course as Course & { credit_units?: number };
                      setEditingCourseId(course.id);
                      setCourseForm({
                        code: course.code,
                        title: course.title,
                        department: course.department,
                        program: course.program ?? "",
                        credit_units: courseWithCredits.credit_units ?? 3,
                        semester: course.semester,
                        year_level: course.year_level,
                        course_type: course.course_type ?? "core",
                        is_common_course: course.is_common_course ?? false,
                        hours_per_week: course.hours_per_week ?? 3,
                        lecture_hours: course.lecture_hours ?? 2,
                        practical_hours: course.practical_hours ?? 0,
                        tutorial_hours: course.tutorial_hours ?? 0,
                        color_code: course.color_code ?? "#3b82f6",
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600"
                    onClick={() => remove("Course", `/api/courses/${course.id}/`)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {filteredCourses.length === 0 ? (
              <p className="text-sm text-black/60">{courses.length ? "No matches found." : "No courses yet."}</p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Terms</h2>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Term name"
              value={termForm.name}
              onChange={(e) => setTermForm({ ...termForm, name: e.target.value })}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="date"
                value={termForm.start_date}
                onChange={(e) => setTermForm({ ...termForm, start_date: e.target.value })}
              />
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="date"
                value={termForm.end_date}
                onChange={(e) => setTermForm({ ...termForm, end_date: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  try {
                    if (editingTermId) {
                      await apiFetch(`/api/terms/${editingTermId}/`, {
                        method: "PUT",
                        body: JSON.stringify(termForm),
                      });
                      setEditingTermId(null);
                    } else {
                      await apiFetch("/api/terms/", {
                        method: "POST",
                        body: JSON.stringify(termForm),
                      });
                    }
                    setTermForm(initialTermForm);
                    setStatus("Term saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingTermId ? "Update term" : "Add term"}
              </button>
              {editingTermId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingTermId(null);
                    setTermForm(initialTermForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredTerms.map((term) => (
              <div
                key={term.id}
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <span>{term.name}</span>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingTermId(term.id);
                      setTermForm({ name: term.name, start_date: "", end_date: "" });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600"
                    onClick={() => remove("Term", `/api/terms/${term.id}/`)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {filteredTerms.length === 0 ? (
              <p className="text-sm text-black/60">{terms.length ? "No matches found." : "No terms yet."}</p>
            ) : null}
          </div>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Rooms</h2>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Room name"
              value={roomForm.name}
              onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="number"
                min={1}
                placeholder="Capacity"
                value={roomForm.capacity}
                onChange={(e) => setRoomForm({ ...roomForm, capacity: Number(e.target.value) })}
              />
              <select
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={roomForm.room_type}
                onChange={(e) => setRoomForm({ ...roomForm, room_type: e.target.value })}
              >
                <option value="lecture">Lecture</option>
                <option value="lab">Lab</option>
                <option value="tutorial">Tutorial</option>
                <option value="seminar">Seminar</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  try {
                    if (editingRoomId) {
                      await apiFetch(`/api/rooms/${editingRoomId}/`, {
                        method: "PUT",
                        body: JSON.stringify(roomForm),
                      });
                      setEditingRoomId(null);
                    } else {
                      await apiFetch("/api/rooms/", {
                        method: "POST",
                        body: JSON.stringify(roomForm),
                      });
                    }
                    setRoomForm(initialRoomForm);
                    setStatus("Room saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingRoomId ? "Update room" : "Add room"}
              </button>
              {editingRoomId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingRoomId(null);
                    setRoomForm(initialRoomForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredRooms.map((room) => (
              <div
                key={room.id}
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <span>
                  {room.name} ({room.room_type}) - {room.capacity} seats
                </span>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingRoomId(room.id);
                      setRoomForm({ name: room.name, capacity: room.capacity, room_type: room.room_type });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600"
                    onClick={() => remove("Room", `/api/rooms/${room.id}/`)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {filteredRooms.length === 0 ? (
              <p className="text-sm text-black/60">{rooms.length ? "No matches found." : "No rooms yet."}</p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Time Slots</h2>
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
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="time"
                value={slotForm.start_time}
                onChange={(e) => setSlotForm({ ...slotForm, start_time: e.target.value })}
              />
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="time"
                value={slotForm.end_time}
                onChange={(e) => setSlotForm({ ...slotForm, end_time: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  try {
                    if (editingSlotId) {
                      await apiFetch(`/api/timeslots/${editingSlotId}/`, {
                        method: "PUT",
                        body: JSON.stringify(slotForm),
                      });
                      setEditingSlotId(null);
                    } else {
                      await apiFetch("/api/timeslots/", {
                        method: "POST",
                        body: JSON.stringify(slotForm),
                      });
                    }
                    setSlotForm(initialSlotForm);
                    setStatus("Time slot saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingSlotId ? "Update time slot" : "Add time slot"}
              </button>
              {editingSlotId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingSlotId(null);
                    setSlotForm(initialSlotForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredTimeslots.map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <span>
                  {dayOptions.find((day) => day.value === slot.day_of_week)?.label ?? "Day"} {slot.start_time} - {slot.end_time}
                </span>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingSlotId(slot.id);
                      setSlotForm({
                        day_of_week: slot.day_of_week,
                        start_time: slot.start_time,
                        end_time: slot.end_time,
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600"
                    onClick={() => remove("Time slot", `/api/timeslots/${slot.id}/`)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {filteredTimeslots.length === 0 ? (
              <p className="text-sm text-black/60">
                {timeslots.length ? "No matches found." : "No time slots yet."}
              </p>
            ) : null}
          </div>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Class Groups</h2>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Class group name"
              value={groupForm.name}
              onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
            />
            <div className="grid gap-3 md:grid-cols-2">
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
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="number"
                min={1}
                placeholder="Year level"
                value={groupForm.year_level}
                onChange={(e) => setGroupForm({ ...groupForm, year_level: Number(e.target.value) })}
              />
            </div>
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              type="number"
              min={1}
              placeholder="Group size"
              value={groupForm.size}
              onChange={(e) => setGroupForm({ ...groupForm, size: Number(e.target.value) })}
            />
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  try {
                    if (editingGroupId) {
                      await apiFetch(`/api/class-groups/${editingGroupId}/`, {
                        method: "PUT",
                        body: JSON.stringify(groupForm),
                      });
                      setEditingGroupId(null);
                    } else {
                      await apiFetch("/api/class-groups/", {
                        method: "POST",
                        body: JSON.stringify(groupForm),
                      });
                    }
                    setGroupForm(initialGroupForm);
                    setStatus("Class group saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingGroupId ? "Update class group" : "Add class group"}
              </button>
              {editingGroupId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingGroupId(null);
                    setGroupForm(initialGroupForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredClassGroups.map((group) => (
              <div
                key={group.id}
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <span>
                  {group.name} - {programById[group.program]?.name ?? ""} (Y{group.year_level})
                </span>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingGroupId(group.id);
                      setGroupForm({
                        name: group.name,
                        program: group.program,
                        year_level: group.year_level,
                        size: group.size,
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600"
                    onClick={() => remove("Class group", `/api/class-groups/${group.id}/`)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {filteredClassGroups.length === 0 ? (
              <p className="text-sm text-black/60">
                {classGroups.length ? "No matches found." : "No class groups yet."}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-6">
        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Teaching Assignments</h2>
          <div className="mt-4 grid gap-3">
            <div className="grid gap-3 md:grid-cols-2">
              <select
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={assignmentForm.course}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, course: e.target.value })}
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
            </div>
            <div className="grid gap-3 md:grid-cols-2">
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
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="number"
                min={1}
                placeholder="Weekly sessions"
                value={assignmentForm.weekly_sessions}
                onChange={(e) =>
                  setAssignmentForm({ ...assignmentForm, weekly_sessions: Number(e.target.value) })
                }
              />
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="number"
                min={30}
                step={30}
                placeholder="Session duration (mins)"
                value={assignmentForm.session_duration_minutes}
                onChange={(e) =>
                  setAssignmentForm({
                    ...assignmentForm,
                    session_duration_minutes: Number(e.target.value),
                  })
                }
              />
              <select
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={assignmentForm.session_type}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, session_type: e.target.value })}
              >
                <option value="lecture">Lecture</option>
                <option value="lab">Lab</option>
                <option value="tutorial">Tutorial</option>
                <option value="seminar">Seminar</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  try {
                    if (editingAssignmentId) {
                      await apiFetch(`/api/teaching-assignments/${editingAssignmentId}/`, {
                        method: "PUT",
                        body: JSON.stringify(assignmentForm),
                      });
                      setEditingAssignmentId(null);
                    } else {
                      await apiFetch("/api/teaching-assignments/", {
                        method: "POST",
                        body: JSON.stringify(assignmentForm),
                      });
                    }
                    setAssignmentForm(initialAssignmentForm);
                    setStatus("Assignment saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingAssignmentId ? "Update assignment" : "Add assignment"}
              </button>
              {editingAssignmentId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingAssignmentId(null);
                    setAssignmentForm(initialAssignmentForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredAssignments.map((assignment) => (
              <div
                key={assignment.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold">
                    {courseById[assignment.course]?.code ?? "Course"} - {courseById[assignment.course]?.title ?? ""}
                  </p>
                  <p className="text-xs text-black/60">
                    {userById[assignment.instructor]?.first_name ?? ""} {userById[assignment.instructor]?.last_name ?? ""}
                    {` - ${classGroupById[assignment.class_group]?.name ?? ""}`}
                    {` - ${termById[assignment.term]?.name ?? ""}`}
                    {` - ${assignment.weekly_sessions}x ${assignment.session_duration_minutes}m ${assignment.session_type}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingAssignmentId(assignment.id);
                      setAssignmentForm({
                        course: assignment.course,
                        instructor: assignment.instructor,
                        class_group: assignment.class_group,
                        term: assignment.term,
                        weekly_sessions: assignment.weekly_sessions,
                        session_duration_minutes: assignment.session_duration_minutes,
                        session_type: assignment.session_type,
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600"
                    onClick={() => remove("Assignment", `/api/teaching-assignments/${assignment.id}/`)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {filteredAssignments.length === 0 ? (
              <p className="text-sm text-black/60">
                {assignments.length ? "No matches found." : "No assignments yet."}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Timetables</h2>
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
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  try {
                    if (editingTimetableId) {
                      await apiFetch(`/api/timetables/${editingTimetableId}/`, {
                        method: "PUT",
                        body: JSON.stringify(timetableForm),
                      });
                      setEditingTimetableId(null);
                    } else {
                      await apiFetch("/api/timetables/", {
                        method: "POST",
                        body: JSON.stringify(timetableForm),
                      });
                    }
                    setTimetableForm(initialTimetableForm);
                    setStatus("Timetable saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingTimetableId ? "Update timetable" : "Add timetable"}
              </button>
              {editingTimetableId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingTimetableId(null);
                    setTimetableForm(initialTimetableForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredTimetables.map((table) => (
              <div
                key={table.id}
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <span>
                  {table.name} ({table.status}) - {termById[table.term]?.name ?? ""}
                </span>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingTimetableId(table.id);
                      setTimetableForm({ name: table.name, term: table.term });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600"
                    onClick={() => remove("Timetable", `/api/timetables/${table.id}/`)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {filteredTimetables.length === 0 ? (
              <p className="text-sm text-black/60">
                {timetables.length ? "No matches found." : "No timetables yet."}
              </p>
            ) : null}
          </div>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Users</h2>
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
            <div className="grid gap-3 md:grid-cols-2">
              <input
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                type="password"
                placeholder="Password"
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
              />
              <select
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              >
                <option value="admin">Admin</option>
                <option value="teacher">Lecturer</option>
                <option value="student">Student</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  try {
                    const payload: Record<string, string> = {
                      email: userForm.email,
                      first_name: userForm.first_name,
                      last_name: userForm.last_name,
                      role: userForm.role,
                    };
                    if (userForm.password) {
                      payload.password = userForm.password;
                    }
                    if (editingUserId) {
                      await apiFetch(`/api/tenant-users/${editingUserId}/`, {
                        method: "PUT",
                        body: JSON.stringify(payload),
                      });
                      setEditingUserId(null);
                    } else {
                      await apiFetch("/api/tenant-users/", {
                        method: "POST",
                        body: JSON.stringify(payload),
                      });
                    }
                    setUserForm(initialUserForm);
                    setStatus("User saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingUserId ? "Update user" : "Add user"}
              </button>
              {editingUserId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingUserId(null);
                    setUserForm(initialUserForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-xs text-black/60">{user.email} - {user.role ?? "member"}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingUserId(user.id);
                      setUserForm({
                        email: user.email,
                        first_name: user.first_name,
                        last_name: user.last_name,
                        password: "",
                        role: user.role ?? "teacher",
                      });
                    }}
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
            {filteredUsers.length === 0 ? (
              <p className="text-sm text-black/60">{users.length ? "No matches found." : "No users yet."}</p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Course Sharing</h2>
          <div className="mt-4 grid gap-3">
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={courseDepartmentForm.course}
              onChange={(e) => setCourseDepartmentForm({ ...courseDepartmentForm, course: e.target.value })}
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
              value={courseDepartmentForm.department}
              onChange={(e) =>
                setCourseDepartmentForm({ ...courseDepartmentForm, department: e.target.value })
              }
            >
              <option value="">Select department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  try {
                    if (editingCourseDepartmentId) {
                      await apiFetch(`/api/course-departments/${editingCourseDepartmentId}/`, {
                        method: "PUT",
                        body: JSON.stringify(courseDepartmentForm),
                      });
                      setEditingCourseDepartmentId(null);
                    } else {
                      await apiFetch("/api/course-departments/", {
                        method: "POST",
                        body: JSON.stringify(courseDepartmentForm),
                      });
                    }
                    setCourseDepartmentForm(initialCourseDepartmentForm);
                    setStatus("Course sharing saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingCourseDepartmentId ? "Update sharing" : "Add sharing"}
              </button>
              {editingCourseDepartmentId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingCourseDepartmentId(null);
                    setCourseDepartmentForm(initialCourseDepartmentForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredCourseDepartments.map((link) => (
              <div
                key={link.id}
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <span>
                  {courseById[link.course]?.code ?? "Course"} - {departmentById[link.department]?.name ?? ""}
                </span>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingCourseDepartmentId(link.id);
                      setCourseDepartmentForm({ course: link.course, department: link.department });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600"
                    onClick={() => remove("Course sharing", `/api/course-departments/${link.id}/`)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {filteredCourseDepartments.length === 0 ? (
              <p className="text-sm text-black/60">
                {courseDepartments.length ? "No matches found." : "No sharing links yet."}
              </p>
            ) : null}
          </div>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Course Instructors</h2>
          <div className="mt-4 grid gap-3">
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={courseInstructorForm.course}
              onChange={(e) => setCourseInstructorForm({ ...courseInstructorForm, course: e.target.value })}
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
              value={courseInstructorForm.instructor}
              onChange={(e) =>
                setCourseInstructorForm({ ...courseInstructorForm, instructor: e.target.value })
              }
            >
              <option value="">Select instructor</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.first_name} {user.last_name}
                </option>
              ))}
            </select>
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={courseInstructorForm.role}
              onChange={(e) => setCourseInstructorForm({ ...courseInstructorForm, role: e.target.value })}
            >
              <option value="primary">Primary</option>
              <option value="assistant">Assistant</option>
              <option value="co">Co-instructor</option>
            </select>
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  try {
                    if (editingCourseInstructorId) {
                      await apiFetch(`/api/course-instructors/${editingCourseInstructorId}/`, {
                        method: "PUT",
                        body: JSON.stringify(courseInstructorForm),
                      });
                      setEditingCourseInstructorId(null);
                    } else {
                      await apiFetch("/api/course-instructors/", {
                        method: "POST",
                        body: JSON.stringify(courseInstructorForm),
                      });
                    }
                    setCourseInstructorForm(initialCourseInstructorForm);
                    setStatus("Course instructor saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingCourseInstructorId ? "Update instructor" : "Add instructor"}
              </button>
              {editingCourseInstructorId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingCourseInstructorId(null);
                    setCourseInstructorForm(initialCourseInstructorForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredCourseInstructors.map((link) => (
              <div
                key={link.id}
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <span>
                  {courseById[link.course]?.code ?? "Course"} - {userById[link.instructor]?.first_name ?? ""} {userById[link.instructor]?.last_name ?? ""} ({link.role})
                </span>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingCourseInstructorId(link.id);
                      setCourseInstructorForm({
                        course: link.course,
                        instructor: link.instructor,
                        role: link.role,
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600"
                    onClick={() => remove("Course instructor", `/api/course-instructors/${link.id}/`)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {filteredCourseInstructors.length === 0 ? (
              <p className="text-sm text-black/60">
                {courseInstructors.length ? "No matches found." : "No instructors yet."}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">Retaker Groups</h2>
          <div className="mt-4 grid gap-3">
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              placeholder="Retaker group name"
              value={retakerGroupForm.name}
              onChange={(e) => setRetakerGroupForm({ ...retakerGroupForm, name: e.target.value })}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <select
                className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
                value={retakerGroupForm.course}
                onChange={(e) => setRetakerGroupForm({ ...retakerGroupForm, course: e.target.value })}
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
                value={retakerGroupForm.term}
                onChange={(e) => setRetakerGroupForm({ ...retakerGroupForm, term: e.target.value })}
              >
                <option value="">Select term</option>
                {terms.map((term) => (
                  <option key={term.id} value={term.id}>
                    {term.name}
                  </option>
                ))}
              </select>
            </div>
            <input
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              type="number"
              min={0}
              placeholder="Group size"
              value={retakerGroupForm.size}
              onChange={(e) => setRetakerGroupForm({ ...retakerGroupForm, size: Number(e.target.value) })}
            />
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  try {
                    if (editingRetakerGroupId) {
                      await apiFetch(`/api/retaker-groups/${editingRetakerGroupId}/`, {
                        method: "PUT",
                        body: JSON.stringify(retakerGroupForm),
                      });
                      setEditingRetakerGroupId(null);
                    } else {
                      await apiFetch("/api/retaker-groups/", {
                        method: "POST",
                        body: JSON.stringify(retakerGroupForm),
                      });
                    }
                    setRetakerGroupForm(initialRetakerGroupForm);
                    setStatus("Retaker group saved.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                {editingRetakerGroupId ? "Update group" : "Add group"}
              </button>
              {editingRetakerGroupId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingRetakerGroupId(null);
                    setRetakerGroupForm(initialRetakerGroupForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredRetakerGroups.map((group) => (
              <div
                key={group.id}
                className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
              >
                <span>
                  {group.name} - {courseById[group.course]?.code ?? "Course"} ({termById[group.term]?.name ?? ""})
                </span>
                <div className="flex gap-2">
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingRetakerGroupId(group.id);
                      setRetakerGroupForm({
                        course: group.course,
                        term: group.term,
                        name: group.name,
                        size: group.size,
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600"
                    onClick={() => remove("Retaker group", `/api/retaker-groups/${group.id}/`)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {filteredRetakerGroups.length === 0 ? (
              <p className="text-sm text-black/60">
                {retakerGroups.length ? "No matches found." : "No retaker groups yet."}
              </p>
            ) : null}
          </div>
        </div>

        <div className="rounded-3xl border border-black/10 bg-white/80 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-[var(--ink)]">User Access</h2>
          <div className="mt-4 grid gap-3">
            <p className="text-xs text-black/60">Editing: {membershipLabel || "Select a user below"}</p>
            <select
              className="rounded-2xl border border-black/10 px-4 py-2 text-sm"
              value={membershipForm.role}
              onChange={(e) => setMembershipForm({ ...membershipForm, role: e.target.value })}
            >
              <option value="admin">Admin</option>
              <option value="teacher">Lecturer</option>
              <option value="student">Student</option>
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={membershipForm.is_active}
                onChange={(e) => setMembershipForm({ ...membershipForm, is_active: e.target.checked })}
              />
              Active
            </label>
            <div className="flex gap-2">
              <button
                className="rounded-2xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                onClick={async () => {
                  setStatus(null);
                  setError(null);
                  if (!editingMembershipId) {
                    setError("Select a user from the list to edit access.");
                    return;
                  }
                  try {
                    await apiFetch(`/api/memberships/${editingMembershipId}/`, {
                      method: "PATCH",
                      body: JSON.stringify(membershipForm),
                    });
                    setEditingMembershipId(null);
                    setMembershipLabel("");
                    setMembershipForm(initialMembershipForm);
                    setStatus("Access updated.");
                    await loadAll();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Request failed");
                  }
                }}
              >
                Update access
              </button>
              {editingMembershipId ? (
                <button
                  className="rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)]"
                  onClick={() => {
                    setEditingMembershipId(null);
                    setMembershipLabel("");
                    setMembershipForm(initialMembershipForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid gap-2">
            {filteredMemberships.map((membership) => {
              const member = userById[membership.user];
              const label = member
                ? `${member.first_name} ${member.last_name} (${member.email})`
                : membership.user;
              return (
                <div
                  key={membership.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold">{label}</p>
                    <p className="text-xs text-black/60">{membership.role} - {membership.is_active ? "Active" : "Inactive"}</p>
                  </div>
                  <button
                    className="text-xs font-semibold text-[var(--accent)]"
                    onClick={() => {
                      setEditingMembershipId(membership.id);
                      setMembershipForm({ role: membership.role, is_active: membership.is_active });
                      setMembershipLabel(label);
                    }}
                  >
                    Edit
                  </button>
                </div>
              );
            })}
            {filteredMemberships.length === 0 ? (
              <p className="text-sm text-black/60">
                {memberships.length ? "No matches found." : "No memberships yet."}
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}

