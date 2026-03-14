from rest_framework import serializers

from .models import AttendanceRecord, AttendanceSession


class AttendanceSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AttendanceSession
        fields = ["id", "timetable_entry", "session_date", "notes", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class AttendanceRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = AttendanceRecord
        fields = ["id", "session", "student", "status", "remarks", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]
