from rest_framework import serializers

from .models import Assessment, AssessmentScore


class AssessmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Assessment
        fields = [
            "id",
            "name",
            "course",
            "term",
            "max_score",
            "weight",
            "due_date",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class AssessmentScoreSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssessmentScore
        fields = ["id", "assessment", "student", "score", "graded_at", "created_at", "updated_at"]
        read_only_fields = ["id", "graded_at", "created_at", "updated_at"]
