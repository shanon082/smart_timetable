from rest_framework import permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from academics.models import Enrollment
from timetable_saas.api import TenantScopedModelViewSet, get_membership_role, get_tenant_for_request

from .models import (
    ClassGroup,
    LecturerAvailability,
    Room,
    TeachingAssignment,
    TimeSlot,
    Timetable,
    TimetableEntry,
)
from .serializers import (
    ClassGroupSerializer,
    LecturerAvailabilitySerializer,
    RoomSerializer,
    TeachingAssignmentSerializer,
    TimeSlotSerializer,
    TimetableEntryDetailSerializer,
    TimetableEntrySerializer,
    TimetableSerializer,
)
from .services import generate_basic_timetable


class RoomViewSet(TenantScopedModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    read_role = "teacher"
    write_role = "staff"


class ClassGroupViewSet(TenantScopedModelViewSet):
    queryset = ClassGroup.objects.all()
    serializer_class = ClassGroupSerializer
    read_role = "teacher"
    write_role = "staff"


class TimeSlotViewSet(TenantScopedModelViewSet):
    queryset = TimeSlot.objects.all()
    serializer_class = TimeSlotSerializer
    read_role = "teacher"
    write_role = "staff"


class TeachingAssignmentViewSet(TenantScopedModelViewSet):
    queryset = TeachingAssignment.objects.all()
    serializer_class = TeachingAssignmentSerializer
    read_role = "teacher"
    write_role = "staff"


class TimetableViewSet(TenantScopedModelViewSet):
    queryset = Timetable.objects.all()
    serializer_class = TimetableSerializer
    read_role = "teacher"
    write_role = "staff"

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
    read_role = "teacher"
    write_role = "staff"

    @action(detail=False, methods=["get"])
    def my_schedule(self, request):
        tenant = get_tenant_for_request(request)
        role = get_membership_role(request.user, tenant)
        if role not in ["teacher", "staff", "admin", "owner"]:
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        entries = (
            self.get_queryset()
            .filter(tenant=tenant, assignment__instructor=request.user)
            .select_related(
                "assignment",
                "assignment__course",
                "assignment__class_group",
                "assignment__term",
                "room",
                "timeslot",
                "timetable",
            )
        )
        serializer = TimetableEntryDetailSerializer(entries, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=["get"], permission_classes=[permissions.IsAuthenticated])
    def student_schedule(self, request):
        tenant = get_tenant_for_request(request)
        role = get_membership_role(request.user, tenant)
        if role not in ["student", "staff", "admin", "owner"]:
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        term_id = request.query_params.get("term_id")
        enrollments = Enrollment.objects.filter(tenant=tenant, student=request.user)
        if term_id:
            enrollments = enrollments.filter(term_id=term_id)
        course_ids = list(enrollments.values_list("course_id", flat=True))
        entries = (
            self.get_queryset()
            .filter(tenant=tenant, assignment__course_id__in=course_ids)
            .select_related(
                "assignment",
                "assignment__course",
                "assignment__class_group",
                "assignment__term",
                "room",
                "timeslot",
                "timetable",
            )
        )
        if term_id:
            entries = entries.filter(assignment__term_id=term_id)
        serializer = TimetableEntryDetailSerializer(entries, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class LecturerAvailabilityViewSet(TenantScopedModelViewSet):
    queryset = LecturerAvailability.objects.all()
    serializer_class = LecturerAvailabilitySerializer
    read_role = "teacher"
    write_role = "teacher"
