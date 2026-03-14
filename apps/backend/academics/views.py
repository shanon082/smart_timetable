from timetable_saas.api import TenantScopedModelViewSet

from .models import AcademicTerm, Course, Department, Program
from .serializers import AcademicTermSerializer, CourseSerializer, DepartmentSerializer, ProgramSerializer


class DepartmentViewSet(TenantScopedModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer


class ProgramViewSet(TenantScopedModelViewSet):
    queryset = Program.objects.all()
    serializer_class = ProgramSerializer


class CourseViewSet(TenantScopedModelViewSet):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer


class AcademicTermViewSet(TenantScopedModelViewSet):
    queryset = AcademicTerm.objects.all()
    serializer_class = AcademicTermSerializer
