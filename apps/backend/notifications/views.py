from timetable_saas.api import TenantScopedModelViewSet

from .models import Announcement, Notification
from .serializers import AnnouncementSerializer, NotificationSerializer


class NotificationViewSet(TenantScopedModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    read_role = "student"
    write_role = "staff"


class AnnouncementViewSet(TenantScopedModelViewSet):
    queryset = Announcement.objects.all()
    serializer_class = AnnouncementSerializer
    read_role = "student"
    write_role = "staff"
