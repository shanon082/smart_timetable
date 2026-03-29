from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from tenancy.models import SubscriptionPlan, Tenant, TenantMembership, TenantSubscription

from .models import UserProfile

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "is_active", "is_staff"]
        read_only_fields = ["id", "is_active", "is_staff"]


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ["id", "display_name", "phone_number", "avatar_url", "bio", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class TenantUserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "is_active", "role"]
        read_only_fields = ["id", "is_active", "role"]

    def get_role(self, obj):
        tenant = self.context.get("tenant")
        if not tenant:
            return None
        membership = obj.tenant_memberships.filter(tenant=tenant, is_active=True).first()
        return membership.role if membership else None


class TenantUserCreateSerializer(serializers.Serializer):
    email = serializers.EmailField()
    first_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    password = serializers.CharField(min_length=8, write_only=True)
    role = serializers.ChoiceField(choices=TenantMembership.ROLE_CHOICES)

    def create(self, validated_data):
        tenant = self.context["tenant"]
        role = validated_data.pop("role")
        email = validated_data["email"]
        password = validated_data.pop("password")

        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", ""),
        )
        TenantMembership.objects.create(tenant=tenant, user=user, role=role, is_active=True)
        return user


class SignupSerializer(serializers.Serializer):
    tenant_name = serializers.CharField(max_length=200)
    tenant_slug = serializers.SlugField(max_length=80)
    admin_email = serializers.EmailField()
    admin_password = serializers.CharField(min_length=8, write_only=True)
    admin_first_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    admin_last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)

    @transaction.atomic
    def create(self, validated_data):
        tenant = Tenant.objects.create(
            name=validated_data["tenant_name"],
            slug=validated_data["tenant_slug"],
        )

        plan, _created = SubscriptionPlan.objects.get_or_create(
            code="basic",
            defaults={"name": "Basic", "monthly_price": 0, "max_users": 50, "features": {"timetable": True}},
        )

        TenantSubscription.objects.create(tenant=tenant, plan=plan, status="trial")

        user = User.objects.create_user(
            username=validated_data["admin_email"],
            email=validated_data["admin_email"],
            password=validated_data["admin_password"],
            first_name=validated_data.get("admin_first_name", ""),
            last_name=validated_data.get("admin_last_name", ""),
        )

        TenantMembership.objects.create(tenant=tenant, user=user, role="owner", is_active=True)

        refresh = RefreshToken.for_user(user)
        return {
            "tenant": tenant,
            "user": user,
            "refresh": str(refresh),
            "access": str(refresh.access_token),
        }
