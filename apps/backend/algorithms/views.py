from timetable_saas.api import TenantScopedModelViewSet

from .models import AlgorithmRun
from .serializers import AlgorithmRunSerializer


class AlgorithmRunViewSet(TenantScopedModelViewSet):
    queryset = AlgorithmRun.objects.all()
    serializer_class = AlgorithmRunSerializer
    read_role = "staff"
    write_role = "staff"
