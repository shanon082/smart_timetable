# Data Model (Target)

## Core
- Tenant
- Membership (user + role + tenant)
- User (global auth)

## Academics
- AcademicYear
- Department
- Course
- CourseDepartment (for common courses)
- CourseLecturer
- CourseRetakerGroup
- Enrollment
- YearOfStudy

## Scheduling
- Room
- TimeSlot
- Schedule
- Timetable
- TimetableAllocation

## Attendance
- AttendanceSession
- AttendanceRecord

## Assessments
- CatTest

## Notifications
- Notification
- Feedback

## Settings
- SystemSetting (per tenant)

## Notes
- All domain tables include tenant_id (ForeignKey to Tenant).
- Use soft-delete for schedules/timetables where needed.
