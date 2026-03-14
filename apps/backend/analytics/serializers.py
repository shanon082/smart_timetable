from rest_framework import serializers

from .models import Metric, Report


class MetricSerializer(serializers.ModelSerializer):
    class Meta:
        model = Metric
        fields = ["id", "key", "value", "metadata", "computed_at", "created_at", "updated_at"]
        read_only_fields = ["id", "computed_at", "created_at", "updated_at"]


class ReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = ["id", "name", "definition", "created_by", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]
