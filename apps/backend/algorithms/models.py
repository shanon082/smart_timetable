from django.conf import settings
from django.db import models

from academics.models import AcademicTerm
from tenancy.models import TenantAwareModel


class AlgorithmRun(TenantAwareModel):
    STATUS_CHOICES = [
        ("queued", "Queued"),
        ("running", "Running"),
        ("failed", "Failed"),
        ("completed", "Completed"),
    ]

    term = models.ForeignKey(AcademicTerm, on_delete=models.PROTECT, related_name="algorithm_runs")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="queued")
    parameters = models.JSONField(default=dict, blank=True)
    result_summary = models.JSONField(default=dict, blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    finished_at = models.DateTimeField(null=True, blank=True)
    triggered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="algorithm_runs"
    )

    def __str__(self) -> str:
        return f"{self.term} - {self.status}"
