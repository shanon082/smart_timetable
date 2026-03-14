from rest_framework import serializers

from .models import (
    ClassGroup,
    Room,
    TeachingAssignment,
    TimeSlot,
    Timetable,
    TimetableEntry,
)


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = ["id", "name", "code", "capacity", "room_type", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class ClassGroupSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClassGroup
        fields = ["id", "name", "program", "year_level", "size", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class TimeSlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = TimeSlot
        fields = ["id", "day_of_week", "start_time", "end_time", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class TeachingAssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeachingAssignment
        fields = [
            "id",
            "course",
            "instructor",
            "class_group",
            "term",
            "weekly_sessions",
            "session_duration_minutes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class TimetableSerializer(serializers.ModelSerializer):
    class Meta:
        model = Timetable
        fields = ["id", "name", "term", "status", "version", "generated_by", "created_at", "updated_at"]
        read_only_fields = ["id", "status", "version", "created_at", "updated_at"]


class TimetableEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = TimetableEntry
        fields = ["id", "timetable", "assignment", "room", "timeslot", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]
