from timetable_saas.api import TenantScopedModelViewSet

from .models import Assessment, AssessmentScore
from .serializers import AssessmentScoreSerializer, AssessmentSerializer


class AssessmentViewSet(TenantScopedModelViewSet):
    queryset = Assessment.objects.all()
    serializer_class = AssessmentSerializer


class AssessmentScoreViewSet(TenantScopedModelViewSet):
    queryset = AssessmentScore.objects.all()
    serializer_class = AssessmentScoreSerializer
