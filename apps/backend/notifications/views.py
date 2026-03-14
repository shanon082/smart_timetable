from timetable_saas.api import TenantScopedModelViewSet

from .models import Announcement, Notification
from .serializers import AnnouncementSerializer, NotificationSerializer


class NotificationViewSet(TenantScopedModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer


class AnnouncementViewSet(TenantScopedModelViewSet):
    queryset = Announcement.objects.all()
    serializer_class = AnnouncementSerializer
