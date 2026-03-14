from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from tenancy.models import TenantMembership

from .serializers import SignupSerializer, UserSerializer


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
