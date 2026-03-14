from django.conf import settings
from django.db import models

from tenancy.models import TenantAwareModel


class Notification(TenantAwareModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications")
    title = models.CharField(max_length=200)
    body = models.TextField()
    read_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title


class Announcement(TenantAwareModel):
    title = models.CharField(max_length=200)
    body = models.TextField()
    publish_at = models.DateTimeField()
    expires_at = models.DateTimeField(null=True, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="announcements"
    )

    class Meta:
        ordering = ["-publish_at"]

    def __str__(self) -> str:
        return self.title
