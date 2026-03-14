# Backend (Django + DRF)

Python is required. Install Python 3.11+ before running.

## Setup
1. python -m venv .venv
2. .venv\Scripts\activate
3. pip install -r requirements.txt
4. python manage.py migrate
5. python manage.py runserver

## Notes
- This backend will use a single database with tenant scoping (tenant_id on all domain models).
- Celery + Redis are planned for timetable generation jobs.
