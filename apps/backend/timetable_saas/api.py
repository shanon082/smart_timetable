from __future__ import annotations

from typing import Optional

from django.db.models import QuerySet
from rest_framework import exceptions, permissions, viewsets

from tenancy.models import Tenant, TenantMembership


def _get_tenant_id(request) -> Optional[str]:
    return request.headers.get("X-Tenant-ID") or request.query_params.get("tenant_id")


def get_tenant_for_request(request) -> Tenant:
    if not request.user or not request.user.is_authenticated:
        raise exceptions.NotAuthenticated()

    tenant_id = _get_tenant_id(request)

    if request.user.is_superuser and tenant_id:
        try:
            return Tenant.objects.get(pk=tenant_id)
        except Tenant.DoesNotExist as exc:
            raise exceptions.ValidationError({"tenant_id": "Tenant not found"}) from exc

    memberships = TenantMembership.objects.filter(user=request.user, is_active=True).select_related("tenant")

    if tenant_id:
        try:
            membership = memberships.get(tenant_id=tenant_id)
        except TenantMembership.DoesNotExist as exc:
            raise exceptions.PermissionDenied("You do not belong to this tenant.") from exc
        return membership.tenant

    if memberships.count() == 1:
        return memberships.first().tenant

    raise exceptions.ValidationError({"tenant_id": "Tenant context required."})


class TenantScopedModelViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_tenant(self) -> Tenant:
        return get_tenant_for_request(self.request)

    def get_queryset(self) -> QuerySet:
        base = super().get_queryset()
        return base.filter(tenant=self.get_tenant())

    def perform_create(self, serializer):
        serializer.save(tenant=self.get_tenant())
