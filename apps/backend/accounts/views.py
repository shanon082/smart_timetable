from rest_framework import mixins, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from tenancy.models import TenantMembership
from timetable_saas.api import TenantRolePermission, get_tenant_for_request

from .serializers import SignupSerializer, TenantUserCreateSerializer, TenantUserSerializer, UserSerializer


class SignupView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = serializer.save()
        return Response(
            {
                "tenant": {"id": payload["tenant"].id, "name": payload["tenant"].name, "slug": payload["tenant"].slug},
                "user": UserSerializer(payload["user"]).data,
                "refresh": payload["refresh"],
                "access": payload["access"],
            },
            status=status.HTTP_201_CREATED,
        )


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        memberships = TenantMembership.objects.filter(user=request.user, is_active=True).select_related("tenant")
        return Response(
            {
                "user": UserSerializer(request.user).data,
                "memberships": [
                    {"tenant_id": m.tenant_id, "tenant_name": m.tenant.name, "role": m.role} for m in memberships
                ],
            }
        )


class TenantUserViewSet(mixins.ListModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet):
    permission_classes = [permissions.IsAuthenticated, TenantRolePermission]
    read_role = "admin"
    write_role = "admin"

    def get_queryset(self):
        tenant = get_tenant_for_request(self.request)
        return (
            TenantMembership.objects.filter(tenant=tenant, is_active=True)
            .select_related("user")
            .values_list("user_id", flat=True)
        )

    def list(self, request, *args, **kwargs):
        tenant = get_tenant_for_request(request)
        users = (
            TenantMembership.objects.filter(tenant=tenant, is_active=True)
            .select_related("user")
            .values_list("user_id", flat=True)
        )
        queryset = self._user_queryset(users)
        serializer = TenantUserSerializer(queryset, many=True, context={"tenant": tenant})
        return Response(serializer.data)

    def create(self, request, *args, **kwargs):
        tenant = get_tenant_for_request(request)
        serializer = TenantUserCreateSerializer(data=request.data, context={"tenant": tenant})
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        output = TenantUserSerializer(user, context={"tenant": tenant})
        return Response(output.data, status=status.HTTP_201_CREATED)

    def _user_queryset(self, user_ids):
        from django.contrib.auth import get_user_model

        User = get_user_model()
        return User.objects.filter(id__in=list(user_ids)).order_by("first_name", "last_name", "email")
