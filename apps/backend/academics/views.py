from timetable_saas.api import TenantScopedModelViewSet, get_membership_role, get_tenant_for_request

from .models import (
    AcademicTerm,
    Course,
    CourseDepartment,
    CourseInstructor,
    Department,
    Enrollment,
    Program,
    RetakerGroup,
)
from .serializers import (
    AcademicTermSerializer,
    CourseDepartmentSerializer,
    CourseInstructorSerializer,
    CourseSerializer,
    DepartmentSerializer,
    EnrollmentSerializer,
    ProgramSerializer,
    RetakerGroupSerializer,
)


class DepartmentViewSet(TenantScopedModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    read_role = "teacher"
    write_role = "staff"


class ProgramViewSet(TenantScopedModelViewSet):
    queryset = Program.objects.all()
    serializer_class = ProgramSerializer
    read_role = "teacher"
    write_role = "staff"


class CourseViewSet(TenantScopedModelViewSet):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    read_role = "teacher"
    write_role = "staff"


class AcademicTermViewSet(TenantScopedModelViewSet):
    queryset = AcademicTerm.objects.all()
    serializer_class = AcademicTermSerializer
    read_role = "teacher"
    write_role = "staff"


class CourseDepartmentViewSet(TenantScopedModelViewSet):
    queryset = CourseDepartment.objects.all()
    serializer_class = CourseDepartmentSerializer
    read_role = "teacher"
    write_role = "staff"


class CourseInstructorViewSet(TenantScopedModelViewSet):
    queryset = CourseInstructor.objects.all()
    serializer_class = CourseInstructorSerializer
    read_role = "teacher"
    write_role = "staff"


class EnrollmentViewSet(TenantScopedModelViewSet):
    queryset = Enrollment.objects.all()
    serializer_class = EnrollmentSerializer
    read_role = "student"
    write_role = "student"

    def get_queryset(self):
        queryset = super().get_queryset()
        tenant = get_tenant_for_request(self.request)
        role = get_membership_role(self.request.user, tenant)
        if role == "student":
            return queryset.filter(student=self.request.user)
        return queryset

    def perform_create(self, serializer):
        tenant = get_tenant_for_request(self.request)
        role = get_membership_role(self.request.user, tenant)
        if role == "student":
            serializer.save(tenant=tenant, student=self.request.user)
        else:
            serializer.save(tenant=tenant)


class RetakerGroupViewSet(TenantScopedModelViewSet):
    queryset = RetakerGroup.objects.all()
    serializer_class = RetakerGroupSerializer
    read_role = "teacher"
    write_role = "staff"
