from rest_framework import serializers

from .models import AlgorithmRun


class AlgorithmRunSerializer(serializers.ModelSerializer):
    class Meta:
        model = AlgorithmRun
        fields = [
            "id",
            "term",
            "status",
            "parameters",
            "result_summary",
            "started_at",
            "finished_at",
            "triggered_by",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
