from rest_framework import serializers

from .models import (
    ClassGroup,
    LecturerAvailability,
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
            "session_type",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class TimetableSerializer(serializers.ModelSerializer):
    class Meta:
        model = Timetable
        fields = [
            "id",
            "name",
            "term",
            "department",
            "status",
            "version",
            "generated_by",
            "metadata",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "status", "version", "created_at", "updated_at"]


class TimetableEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = TimetableEntry
        fields = [
            "id",
            "timetable",
            "assignment",
            "room",
            "timeslot",
            "session_type",
            "color_code",
            "notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class TimetableEntryDetailSerializer(serializers.ModelSerializer):
    course_code = serializers.CharField(source="assignment.course.code", read_only=True)
    course_title = serializers.CharField(source="assignment.course.title", read_only=True)
    class_group = serializers.CharField(source="assignment.class_group.name", read_only=True)
    instructor_id = serializers.IntegerField(source="assignment.instructor_id", read_only=True)
    term_name = serializers.CharField(source="assignment.term.name", read_only=True)
    room_name = serializers.CharField(source="room.name", read_only=True)
    room_type = serializers.CharField(source="room.room_type", read_only=True)
    day_of_week = serializers.IntegerField(source="timeslot.day_of_week", read_only=True)
    start_time = serializers.TimeField(source="timeslot.start_time", read_only=True)
    end_time = serializers.TimeField(source="timeslot.end_time", read_only=True)
    timetable_name = serializers.CharField(source="timetable.name", read_only=True)
    timetable_status = serializers.CharField(source="timetable.status", read_only=True)

    class Meta:
        model = TimetableEntry
        fields = [
            "id",
            "timetable",
            "timetable_name",
            "timetable_status",
            "assignment",
            "course_code",
            "course_title",
            "class_group",
            "instructor_id",
            "term_name",
            "room",
            "room_name",
            "room_type",
            "timeslot",
            "day_of_week",
            "start_time",
            "end_time",
            "session_type",
            "color_code",
            "notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class LecturerAvailabilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = LecturerAvailability
        fields = [
            "id",
            "instructor",
            "day_of_week",
            "start_time",
            "end_time",
            "is_available",
            "term",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
