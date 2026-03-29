from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from academics.views import (
    AcademicTermViewSet,
    CourseDepartmentViewSet,
    CourseInstructorViewSet,
    CourseViewSet,
    DepartmentViewSet,
    EnrollmentViewSet,
    ProgramViewSet,
    RetakerGroupViewSet,
)
from accounts.views import MeView, SignupView, TenantUserViewSet
from algorithms.views import AlgorithmRunViewSet
from analytics.views import MetricViewSet, ReportViewSet
from assessments.views import AssessmentScoreViewSet, AssessmentViewSet
from attendance.views import AttendanceRecordViewSet, AttendanceSessionViewSet
from imports.views import ImportJobViewSet, ImportRowErrorViewSet
from notifications.views import AnnouncementViewSet, NotificationViewSet
from scheduling.views import (
    ClassGroupViewSet,
    LecturerAvailabilityViewSet,
    RoomViewSet,
    TeachingAssignmentViewSet,
    TimeSlotViewSet,
    TimetableEntryViewSet,
    TimetableViewSet,
)
from tenancy.views import (
    SubscriptionPlanViewSet,
    TenantMembershipViewSet,
    TenantSubscriptionViewSet,
    TenantViewSet,
)


def health_check(_request):
    return JsonResponse({"status": "ok"})

router = DefaultRouter()
router.register(r"tenants", TenantViewSet, basename="tenant")
router.register(r"subscription-plans", SubscriptionPlanViewSet, basename="subscription-plan")
router.register(r"subscriptions", TenantSubscriptionViewSet, basename="subscription")
router.register(r"memberships", TenantMembershipViewSet, basename="membership")
router.register(r"departments", DepartmentViewSet, basename="department")
router.register(r"programs", ProgramViewSet, basename="program")
router.register(r"courses", CourseViewSet, basename="course")
router.register(r"course-departments", CourseDepartmentViewSet, basename="course-department")
router.register(r"course-instructors", CourseInstructorViewSet, basename="course-instructor")
router.register(r"enrollments", EnrollmentViewSet, basename="enrollment")
router.register(r"retaker-groups", RetakerGroupViewSet, basename="retaker-group")
router.register(r"terms", AcademicTermViewSet, basename="term")
router.register(r"rooms", RoomViewSet, basename="room")
router.register(r"class-groups", ClassGroupViewSet, basename="class-group")
router.register(r"timeslots", TimeSlotViewSet, basename="timeslot")
router.register(r"teaching-assignments", TeachingAssignmentViewSet, basename="teaching-assignment")
router.register(r"timetables", TimetableViewSet, basename="timetable")
router.register(r"timetable-entries", TimetableEntryViewSet, basename="timetable-entry")
router.register(r"lecturer-availability", LecturerAvailabilityViewSet, basename="lecturer-availability")
router.register(r"attendance-sessions", AttendanceSessionViewSet, basename="attendance-session")
router.register(r"attendance-records", AttendanceRecordViewSet, basename="attendance-record")
router.register(r"assessments", AssessmentViewSet, basename="assessment")
router.register(r"assessment-scores", AssessmentScoreViewSet, basename="assessment-score")
router.register(r"notifications", NotificationViewSet, basename="notification")
router.register(r"announcements", AnnouncementViewSet, basename="announcement")
router.register(r"metrics", MetricViewSet, basename="metric")
router.register(r"reports", ReportViewSet, basename="report")
router.register(r"import-jobs", ImportJobViewSet, basename="import-job")
router.register(r"import-errors", ImportRowErrorViewSet, basename="import-error")
router.register(r"algorithm-runs", AlgorithmRunViewSet, basename="algorithm-run")
router.register(r"tenant-users", TenantUserViewSet, basename="tenant-user")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/signup/", SignupView.as_view(), name="signup"),
    path("api/auth/me/", MeView.as_view(), name="me"),
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/", include(router.urls)),
    path("health/", health_check),
]
