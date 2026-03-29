from django.conf import settings
from django.db import models

from tenancy.models import TenantAwareModel


class Department(TenantAwareModel):
    name = models.CharField(max_length=160)
    code = models.CharField(max_length=20, blank=True)

    class Meta:
        unique_together = [("tenant", "name")]

    def __str__(self) -> str:
        return self.name


class Program(TenantAwareModel):
    name = models.CharField(max_length=160)
    code = models.CharField(max_length=30, blank=True)
    department = models.ForeignKey(Department, on_delete=models.PROTECT, related_name="programs")
    duration_years = models.PositiveSmallIntegerField(default=3)

    class Meta:
        unique_together = [("tenant", "name")]

    def __str__(self) -> str:
        return self.name


class Course(TenantAwareModel):
    SEMESTER_CHOICES = [
        (1, "Semester 1"),
        (2, "Semester 2"),
    ]

    TYPE_CHOICES = [
        ("core", "Core"),
        ("elective", "Elective"),
        ("common", "Common"),
        ("other", "Other"),
    ]

    code = models.CharField(max_length=30)
    title = models.CharField(max_length=200)
    credit_units = models.PositiveSmallIntegerField(default=3)
    department = models.ForeignKey(Department, on_delete=models.PROTECT, related_name="courses")
    program = models.ForeignKey(Program, on_delete=models.PROTECT, related_name="courses", null=True, blank=True)
    semester = models.PositiveSmallIntegerField(choices=SEMESTER_CHOICES, default=1)
    year_level = models.PositiveSmallIntegerField(default=1)
    course_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default="core")
    is_common_course = models.BooleanField(default=False)
    hours_per_week = models.PositiveSmallIntegerField(default=1)
    lecture_hours = models.PositiveSmallIntegerField(default=0)
    practical_hours = models.PositiveSmallIntegerField(default=0)
    tutorial_hours = models.PositiveSmallIntegerField(default=0)
    color_code = models.CharField(max_length=20, default="#3b82f6")

    class Meta:
        unique_together = [("tenant", "code")]

    def __str__(self) -> str:
        return f"{self.code} - {self.title}"


class AcademicTerm(TenantAwareModel):
    name = models.CharField(max_length=120)
    start_date = models.DateField()
    end_date = models.DateField()
    is_active = models.BooleanField(default=False)

    class Meta:
        unique_together = [("tenant", "name")]

    def __str__(self) -> str:
        return self.name


class CourseDepartment(TenantAwareModel):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="shared_departments")
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name="shared_courses")

    class Meta:
        unique_together = [("tenant", "course", "department")]

    def __str__(self) -> str:
        return f"{self.course} - {self.department}"


class CourseInstructor(TenantAwareModel):
    ROLE_CHOICES = [
        ("primary", "Primary"),
        ("assistant", "Assistant"),
    ]

    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="instructors")
    instructor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="course_assignments")
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="primary")

    class Meta:
        unique_together = [("tenant", "course", "instructor")]

    def __str__(self) -> str:
        return f"{self.course} - {self.instructor}"


class Enrollment(TenantAwareModel):
    STATUS_CHOICES = [
        ("active", "Active"),
        ("dropped", "Dropped"),
        ("completed", "Completed"),
    ]

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="course_enrollments"
    )
    course = models.ForeignKey(Course, on_delete=models.PROTECT, related_name="enrollments")
    term = models.ForeignKey(AcademicTerm, on_delete=models.PROTECT, related_name="enrollments")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")

    class Meta:
        unique_together = [("tenant", "student", "course", "term")]

    def __str__(self) -> str:
        return f"{self.student} - {self.course}"


class RetakerGroup(TenantAwareModel):
    course = models.ForeignKey(Course, on_delete=models.PROTECT, related_name="retaker_groups")
    term = models.ForeignKey(AcademicTerm, on_delete=models.PROTECT, related_name="retaker_groups")
    name = models.CharField(max_length=120)
    size = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = [("tenant", "course", "term", "name")]

    def __str__(self) -> str:
        return f"{self.course} - {self.name}"
