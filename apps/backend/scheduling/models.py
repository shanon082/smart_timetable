from django.conf import settings
from django.db import models

from academics.models import AcademicTerm, Course, Program
from tenancy.models import TenantAwareModel


class Room(TenantAwareModel):
    ROOM_TYPES = [
        ("lecture", "Lecture Hall"),
        ("lab", "Lab"),
        ("seminar", "Seminar Room"),
        ("other", "Other"),
    ]

    name = models.CharField(max_length=120)
    code = models.CharField(max_length=40, blank=True)
    capacity = models.PositiveIntegerField(default=0)
    room_type = models.CharField(max_length=20, choices=ROOM_TYPES, default="lecture")

    class Meta:
        unique_together = [("tenant", "name")]

    def __str__(self) -> str:
        return self.name


class ClassGroup(TenantAwareModel):
    name = models.CharField(max_length=120)
    program = models.ForeignKey(Program, on_delete=models.PROTECT, related_name="class_groups")
    year_level = models.PositiveSmallIntegerField(default=1)
    size = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = [("tenant", "name")]

    def __str__(self) -> str:
        return self.name


class TimeSlot(TenantAwareModel):
    DAY_CHOICES = [
        (0, "Monday"),
        (1, "Tuesday"),
        (2, "Wednesday"),
        (3, "Thursday"),
        (4, "Friday"),
        (5, "Saturday"),
        (6, "Sunday"),
    ]

    day_of_week = models.PositiveSmallIntegerField(choices=DAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()

    class Meta:
        unique_together = [("tenant", "day_of_week", "start_time", "end_time")]
        ordering = ["day_of_week", "start_time"]

    def __str__(self) -> str:
        return f"{self.get_day_of_week_display()} {self.start_time}-{self.end_time}"


class TeachingAssignment(TenantAwareModel):
    course = models.ForeignKey(Course, on_delete=models.PROTECT, related_name="assignments")
    instructor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="teaching_assignments"
    )
    class_group = models.ForeignKey(ClassGroup, on_delete=models.PROTECT, related_name="assignments")
    term = models.ForeignKey(AcademicTerm, on_delete=models.PROTECT, related_name="assignments")
    weekly_sessions = models.PositiveSmallIntegerField(default=1)
    session_duration_minutes = models.PositiveSmallIntegerField(default=60)

    def __str__(self) -> str:
        return f"{self.course} ({self.class_group})"


class Timetable(TenantAwareModel):
    STATUS_CHOICES = [
        ("draft", "Draft"),
        ("generated", "Generated"),
        ("published", "Published"),
    ]

    name = models.CharField(max_length=120)
    term = models.ForeignKey(AcademicTerm, on_delete=models.PROTECT, related_name="timetables")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="draft")
    version = models.PositiveSmallIntegerField(default=1)
    generated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="timetables_generated"
    )

    class Meta:
        unique_together = [("tenant", "term", "name", "version")]

    def __str__(self) -> str:
        return f"{self.name} ({self.term})"


class TimetableEntry(TenantAwareModel):
    timetable = models.ForeignKey(Timetable, on_delete=models.CASCADE, related_name="entries")
    assignment = models.ForeignKey(TeachingAssignment, on_delete=models.PROTECT, related_name="entries")
    room = models.ForeignKey(Room, on_delete=models.PROTECT, related_name="entries")
    timeslot = models.ForeignKey(TimeSlot, on_delete=models.PROTECT, related_name="entries")

    class Meta:
        unique_together = [("tenant", "timetable", "room", "timeslot")]

    def __str__(self) -> str:
        return f"{self.assignment} @ {self.timeslot}"
