from datetime import time

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from academics.models import AcademicTerm, Course, Department, Program
from scheduling.models import ClassGroup, Room, TeachingAssignment, TimeSlot, Timetable
from tenancy.models import SubscriptionPlan, Tenant, TenantMembership, TenantSubscription


class Command(BaseCommand):
    help = "Seed demo data for timetable SaaS."

    def add_arguments(self, parser):
        parser.add_argument("--tenant-slug", default="demo-school")
        parser.add_argument("--tenant-name", default="Demo School")
        parser.add_argument("--admin-email", default="admin@demo.school")
        parser.add_argument("--admin-password", default="DemoPass123!")

    def handle(self, *args, **options):
        tenant, _ = Tenant.objects.get_or_create(
            slug=options["tenant_slug"], defaults={"name": options["tenant_name"]}
        )

        plan, _ = SubscriptionPlan.objects.get_or_create(
            code="basic",
            defaults={"name": "Basic", "monthly_price": 0, "max_users": 50, "features": {"timetable": True}},
        )
        TenantSubscription.objects.get_or_create(tenant=tenant, defaults={"plan": plan, "status": "trial"})

        User = get_user_model()
        admin_user, _ = User.objects.get_or_create(
            username=options["admin_email"],
            defaults={"email": options["admin_email"], "first_name": "Admin", "last_name": "User"},
        )
        if not admin_user.has_usable_password():
            admin_user.set_password(options["admin_password"])
            admin_user.save(update_fields=["password"])

        TenantMembership.objects.get_or_create(
            tenant=tenant, user=admin_user, defaults={"role": "owner", "is_active": True}
        )

        dept, _ = Department.objects.get_or_create(tenant=tenant, name="Science", defaults={"code": "SCI"})
        program, _ = Program.objects.get_or_create(
            tenant=tenant,
            name="Computer Science",
            defaults={"code": "CS", "department": dept, "duration_years": 3},
        )

        courses = []
        for code, title in [("CS101", "Intro to CS"), ("CS201", "Data Structures"), ("CS301", "Databases")]:
            course, _ = Course.objects.get_or_create(
                tenant=tenant,
                code=code,
                defaults={"title": title, "credit_units": 3, "department": dept, "program": program},
            )
            courses.append(course)

        term, _ = AcademicTerm.objects.get_or_create(
            tenant=tenant,
            name="2026 Semester 1",
            defaults={"start_date": timezone.now().date(), "end_date": timezone.now().date(), "is_active": True},
        )

        class_group, _ = ClassGroup.objects.get_or_create(
            tenant=tenant,
            name="CS Year 1",
            defaults={"program": program, "year_level": 1, "size": 60},
        )

        room, _ = Room.objects.get_or_create(
            tenant=tenant, name="Lab A", defaults={"code": "LAB-A", "capacity": 80, "room_type": "lab"}
        )
        Room.objects.get_or_create(
            tenant=tenant, name="Lecture Hall 1", defaults={"code": "LH-1", "capacity": 120, "room_type": "lecture"}
        )

        for day in range(5):
            for start, end in [(time(8, 0), time(10, 0)), (time(10, 0), time(12, 0)), (time(13, 0), time(15, 0))]:
                TimeSlot.objects.get_or_create(
                    tenant=tenant, day_of_week=day, start_time=start, end_time=end
                )

        instructor, _ = User.objects.get_or_create(
            username="teacher1@demo.school", defaults={"email": "teacher1@demo.school", "first_name": "Teacher"}
        )
        if not instructor.has_usable_password():
            instructor.set_password("TeacherPass123!")
            instructor.save(update_fields=["password"])
        TenantMembership.objects.get_or_create(
            tenant=tenant, user=instructor, defaults={"role": "teacher", "is_active": True}
        )

        for course in courses:
            TeachingAssignment.objects.get_or_create(
                tenant=tenant,
                course=course,
                instructor=instructor,
                class_group=class_group,
                term=term,
                defaults={"weekly_sessions": 2, "session_duration_minutes": 120},
            )

        Timetable.objects.get_or_create(
            tenant=tenant,
            name="Main Timetable",
            term=term,
            defaults={"status": "draft", "version": 1, "generated_by": admin_user},
        )

        self.stdout.write(self.style.SUCCESS("Demo data seeded."))
