from django.db import models

from tenancy.models import TenantAwareModel


class ImportJob(TenantAwareModel):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("processing", "Processing"),
        ("failed", "Failed"),
        ("completed", "Completed"),
    ]

    kind = models.CharField(max_length=80)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    source_file = models.CharField(max_length=255, blank=True)
    summary = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    finished_at = models.DateTimeField(null=True, blank=True)

    def __str__(self) -> str:
        return f"{self.kind} - {self.status}"


class ImportRowError(TenantAwareModel):
    job = models.ForeignKey(ImportJob, on_delete=models.CASCADE, related_name="row_errors")
    row_number = models.PositiveIntegerField()
    message = models.TextField()

    def __str__(self) -> str:
        return f"Row {self.row_number}"
