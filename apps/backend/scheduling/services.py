from django.db import transaction

from .models import Room, TeachingAssignment, TimeSlot, TimetableEntry


@transaction.atomic
def generate_basic_timetable(timetable):
    TimetableEntry.objects.filter(timetable=timetable, tenant=timetable.tenant).delete()

    assignments = (
        TeachingAssignment.objects.filter(tenant=timetable.tenant, term=timetable.term)
        .select_related("course", "class_group", "instructor")
        .order_by("id")
    )
    timeslots = list(TimeSlot.objects.filter(tenant=timetable.tenant).order_by("day_of_week", "start_time"))
    rooms = list(Room.objects.filter(tenant=timetable.tenant).order_by("name"))

    if not timeslots or not rooms:
        return {"created": 0, "skipped": assignments.count(), "reason": "Missing rooms or timeslots"}

    room_used = set()
    teacher_used = set()
    group_used = set()
    created = 0
    skipped = 0

    for assignment in assignments:
        sessions = max(1, assignment.weekly_sessions)
        sessions_created = 0
        for timeslot in timeslots:
            for room in rooms:
                if room.capacity and assignment.class_group.size and room.capacity < assignment.class_group.size:
                    continue

                room_key = (room.id, timeslot.id)
                teacher_key = (assignment.instructor_id, timeslot.id)
                group_key = (assignment.class_group_id, timeslot.id)

                if room_key in room_used:
                    continue
                if teacher_key in teacher_used:
                    continue
                if group_key in group_used:
                    continue

                TimetableEntry.objects.create(
                    tenant=timetable.tenant,
                    timetable=timetable,
                    assignment=assignment,
                    room=room,
                    timeslot=timeslot,
                    session_type=assignment.session_type,
                    color_code=assignment.course.color_code,
                )
                room_used.add(room_key)
                teacher_used.add(teacher_key)
                group_used.add(group_key)
                created += 1
                sessions_created += 1

                if sessions_created >= sessions:
                    break
            if sessions_created >= sessions:
                break

        if sessions_created < sessions:
            skipped += sessions - sessions_created

    return {"created": created, "skipped": skipped}
