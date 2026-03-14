# Feature Map

## Roles
- Admin
- Lecturer
- Student

## Admin Features
- Courses management (including L:P:T hours, common courses, retaker groups)
- Departments / Rooms / Lecturers / Availability / Time slots CRUD
- Timetable generation (CSP / Genetic / AI / Hybrid)
- Timetable conflict view + manual edits (add/move/delete)
- Notifications broadcast to roles
- Feedback management + responses
- Bulk CSV import (lecturers, rooms, courses, departments)
- Analytics dashboard (rooms, lecturers, time slots, days)
- Branding + theme + academic years

## Lecturer Features
- Attendance sessions with QR + rotating class code
- Attendance analytics + CSV/PDF exports
- Availability management
- CAT scheduling + updates + cancellations
- Notifications + feedback to admin
- Schedule export (CSV/PDF/ICS)

## Student Features
- Timetable view + PDF/CSV export + calendar sync (ICS + Google)
- Course enrollment / unenrollment
- Attendance QR scan + class code verification + history
- CAT schedule view
- Notifications + feedback

## Backend App Mapping (Django)
- accounts: users, roles, auth, verification, profiles
- tenancy: tenants, memberships, subscriptions, usage limits
- academics: departments, courses, years, enrollments, academic years
- scheduling: rooms, time slots, schedules, timetables, conflicts
- algorithms: CSP/Genetic/AI/Hybrid generation jobs
- attendance: sessions, QR/TOTP, records, reports
- assessments: CAT scheduling
- notifications: notifications + feedback
- analytics: aggregates + exports
- imports: CSV validation + imports

## Frontend Mapping (Next.js)
- /admin/*: resource CRUD, generation, timetable editor, analytics, imports, settings
- /lecturer/*: schedule, attendance, availability, CAT, notifications
- /student/*: timetable, attendance, courses, CAT, notifications
