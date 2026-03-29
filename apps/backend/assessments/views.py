from timetable_saas.api import TenantScopedModelViewSet

from .models import Assessment, AssessmentScore
from .serializers import AssessmentScoreSerializer, AssessmentSerializer


class AssessmentViewSet(TenantScopedModelViewSet):
    queryset = Assessment.objects.all()
    serializer_class = AssessmentSerializer
    read_role = "teacher"
    write_role = "teacher"


class AssessmentScoreViewSet(TenantScopedModelViewSet):
    queryset = AssessmentScore.objects.all()
    serializer_class = AssessmentScoreSerializer
    read_role = "teacher"
    write_role = "teacher"
