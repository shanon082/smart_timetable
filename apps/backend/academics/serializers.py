from rest_framework import serializers

from .models import (
    AcademicTerm,
    Course,
    CourseDepartment,
    CourseInstructor,
    Department,
    Enrollment,
    Program,
    RetakerGroup,
)


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ["id", "name", "code", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class ProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = Program
        fields = ["id", "name", "code", "department", "duration_years", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = [
            "id",
            "code",
            "title",
            "credit_units",
            "department",
            "program",
            "semester",
            "year_level",
            "course_type",
            "is_common_course",
            "hours_per_week",
            "lecture_hours",
            "practical_hours",
            "tutorial_hours",
            "color_code",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class AcademicTermSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicTerm
        fields = ["id", "name", "start_date", "end_date", "is_active", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class CourseDepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = CourseDepartment
        fields = ["id", "course", "department", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class CourseInstructorSerializer(serializers.ModelSerializer):
    class Meta:
        model = CourseInstructor
        fields = ["id", "course", "instructor", "role", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class EnrollmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enrollment
        fields = ["id", "student", "course", "term", "status", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class RetakerGroupSerializer(serializers.ModelSerializer):
    class Meta:
        model = RetakerGroup
        fields = ["id", "course", "term", "name", "size", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]
