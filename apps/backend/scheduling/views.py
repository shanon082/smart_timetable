from rest_framework import status
from rest_framework.decorators import action
from rest_framework.response import Response

from timetable_saas.api import TenantScopedModelViewSet, get_tenant_for_request

from .models import (
    ClassGroup,
    Room,
    TeachingAssignment,
    TimeSlot,
    Timetable,
    TimetableEntry,
)
from .serializers import (
    ClassGroupSerializer,
    RoomSerializer,
    TeachingAssignmentSerializer,
    TimeSlotSerializer,
    TimetableEntrySerializer,
    TimetableSerializer,
)
from .services import generate_basic_timetable


class RoomViewSet(TenantScopedModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer


class ClassGroupViewSet(TenantScopedModelViewSet):
    queryset = ClassGroup.objects.all()
    serializer_class = ClassGroupSerializer


class TimeSlotViewSet(TenantScopedModelViewSet):
    queryset = TimeSlot.objects.all()
    serializer_class = TimeSlotSerializer


class TeachingAssignmentViewSet(TenantScopedModelViewSet):
    queryset = TeachingAssignment.objects.all()
    serializer_class = TeachingAssignmentSerializer


class TimetableViewSet(TenantScopedModelViewSet):
    queryset = Timetable.objects.all()
    serializer_class = TimetableSerializer

    def perform_create(self, serializer):
        serializer.save(tenant=get_tenant_for_request(self.request), generated_by=self.request.user)

    @action(detail=True, methods=["post"])
    def generate(self, request, pk=None):
        timetable = self.get_object()
        summary = generate_basic_timetable(timetable)
        timetable.status = "generated"
        timetable.save(update_fields=["status"])
        return Response(summary, status=status.HTTP_200_OK)


class TimetableEntryViewSet(TenantScopedModelViewSet):
    queryset = TimetableEntry.objects.all()
    serializer_class = TimetableEntrySerializer
