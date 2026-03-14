from django.conf import settings
from django.db import models

from tenancy.models import TenantAwareModel


class Metric(TenantAwareModel):
    key = models.CharField(max_length=120)
    value = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    metadata = models.JSONField(default=dict, blank=True)
    computed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [("tenant", "key", "computed_at")]
        ordering = ["-computed_at"]

    def __str__(self) -> str:
        return self.key


class Report(TenantAwareModel):
    name = models.CharField(max_length=160)
    definition = models.JSONField(default=dict, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="reports"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.name
