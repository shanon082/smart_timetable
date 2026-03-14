from rest_framework import serializers

from .models import ImportJob, ImportRowError


class ImportJobSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImportJob
        fields = ["id", "kind", "status", "source_file", "summary", "created_at", "finished_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class ImportRowErrorSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImportRowError
        fields = ["id", "job", "row_number", "message", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]
