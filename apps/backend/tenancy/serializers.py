from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import SubscriptionPlan, Tenant, TenantMembership, TenantSubscription

User = get_user_model()


class TenantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tenant
        fields = ["id", "name", "slug", "status", "timezone", "created_at", "updated_at"]
        read_only_fields = ["id", "status", "created_at", "updated_at"]


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionPlan
        fields = ["id", "code", "name", "monthly_price", "max_users", "features"]


class TenantSubscriptionSerializer(serializers.ModelSerializer):
    plan = SubscriptionPlanSerializer(read_only=True)
    plan_id = serializers.PrimaryKeyRelatedField(
        queryset=SubscriptionPlan.objects.all(), source="plan", write_only=True
    )

    class Meta:
        model = TenantSubscription
        fields = [
            "id",
            "tenant",
            "plan",
            "plan_id",
            "status",
            "current_period_start",
            "current_period_end",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "tenant", "created_at", "updated_at"]


class TenantMembershipSerializer(serializers.ModelSerializer):
    user_id = serializers.PrimaryKeyRelatedField(queryset=User.objects.all(), source="user", write_only=True)
    user = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = TenantMembership
        fields = ["id", "tenant", "user", "user_id", "role", "is_active", "joined_at"]
        read_only_fields = ["id", "tenant", "joined_at"]
