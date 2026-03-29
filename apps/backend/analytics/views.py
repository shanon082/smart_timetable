from timetable_saas.api import TenantScopedModelViewSet

from .models import Metric, Report
from .serializers import MetricSerializer, ReportSerializer


class MetricViewSet(TenantScopedModelViewSet):
    queryset = Metric.objects.all()
    serializer_class = MetricSerializer
    read_role = "admin"
    write_role = "admin"


class ReportViewSet(TenantScopedModelViewSet):
    queryset = Report.objects.all()
    serializer_class = ReportSerializer
    read_role = "admin"
    write_role = "admin"
