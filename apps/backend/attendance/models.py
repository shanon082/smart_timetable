from django.conf import settings
from django.db import models

from scheduling.models import TimetableEntry
from tenancy.models import TenantAwareModel


class AttendanceSession(TenantAwareModel):
    timetable_entry = models.ForeignKey(TimetableEntry, on_delete=models.PROTECT, related_name="attendance_sessions")
    session_date = models.DateField()
    notes = models.TextField(blank=True)

    class Meta:
        unique_together = [("tenant", "timetable_entry", "session_date")]

    def __str__(self) -> str:
        return f"{self.timetable_entry} on {self.session_date}"


class AttendanceRecord(TenantAwareModel):
    STATUS_CHOICES = [
        ("present", "Present"),
        ("absent", "Absent"),
        ("late", "Late"),
        ("excused", "Excused"),
    ]

    session = models.ForeignKey(AttendanceSession, on_delete=models.CASCADE, related_name="records")
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="attendance_records")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="present")
    remarks = models.CharField(max_length=255, blank=True)

    class Meta:
        unique_together = [("tenant", "session", "student")]

    def __str__(self) -> str:
        return f"{self.student} - {self.status}"
