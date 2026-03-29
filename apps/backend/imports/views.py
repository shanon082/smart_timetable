from timetable_saas.api import TenantScopedModelViewSet

from .models import ImportJob, ImportRowError
from .serializers import ImportJobSerializer, ImportRowErrorSerializer


class ImportJobViewSet(TenantScopedModelViewSet):
    queryset = ImportJob.objects.all()
    serializer_class = ImportJobSerializer
    read_role = "staff"
    write_role = "staff"


class ImportRowErrorViewSet(TenantScopedModelViewSet):
    queryset = ImportRowError.objects.all()
    serializer_class = ImportRowErrorSerializer
    read_role = "staff"
    write_role = "staff"
