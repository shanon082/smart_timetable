from timetable_saas.api import TenantScopedModelViewSet

from .models import AttendanceRecord, AttendanceSession
from .serializers import AttendanceRecordSerializer, AttendanceSessionSerializer


class AttendanceSessionViewSet(TenantScopedModelViewSet):
    queryset = AttendanceSession.objects.all()
    serializer_class = AttendanceSessionSerializer
    read_role = "teacher"
    write_role = "teacher"


class AttendanceRecordViewSet(TenantScopedModelViewSet):
    queryset = AttendanceRecord.objects.all()
    serializer_class = AttendanceRecordSerializer
    read_role = "teacher"
    write_role = "teacher"
