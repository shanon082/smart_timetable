from rest_framework import permissions, viewsets

from timetable_saas.api import get_tenant_for_request

from .models import SubscriptionPlan, Tenant, TenantMembership, TenantSubscription
from .serializers import (
    SubscriptionPlanSerializer,
    TenantMembershipSerializer,
    TenantSerializer,
    TenantSubscriptionSerializer,
)


class TenantViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = TenantSerializer

    def get_queryset(self):
        if self.request.user.is_superuser:
            return Tenant.objects.all()
        return Tenant.objects.filter(memberships__user=self.request.user, memberships__is_active=True).distinct()


class SubscriptionPlanViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    queryset = SubscriptionPlan.objects.all()
    serializer_class = SubscriptionPlanSerializer


class TenantSubscriptionViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = TenantSubscriptionSerializer

    def get_queryset(self):
        tenant = get_tenant_for_request(self.request)
        return TenantSubscription.objects.filter(tenant=tenant)

    def perform_create(self, serializer):
        serializer.save(tenant=get_tenant_for_request(self.request))


class TenantMembershipViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = TenantMembershipSerializer

    def get_queryset(self):
        tenant = get_tenant_for_request(self.request)
        return TenantMembership.objects.filter(tenant=tenant)

    def perform_create(self, serializer):
        serializer.save(tenant=get_tenant_for_request(self.request))
