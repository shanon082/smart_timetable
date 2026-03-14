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

    used = set()
    created = 0
    skipped = 0

    for assignment in assignments:
        sessions = max(1, assignment.weekly_sessions)
        for _ in range(sessions):
            placed = False
            for timeslot in timeslots:
                for room in rooms:
                    key = (room.id, timeslot.id)
                    if key in used:
                        continue
                    TimetableEntry.objects.create(
                        tenant=timetable.tenant,
                        timetable=timetable,
                        assignment=assignment,
                        room=room,
                        timeslot=timeslot,
                    )
                    used.add(key)
                    created += 1
                    placed = True
                    break
                if placed:
                    break
            if not placed:
                skipped += 1

    return {"created": created, "skipped": skipped}
