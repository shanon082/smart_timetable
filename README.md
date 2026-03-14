# Timetable SaaS

Monorepo for the Timetable SaaS rewrite.

## Structure
- apps/web: Next.js (TypeScript) frontend
- apps/backend: Django + DRF backend
- docs: Architecture, feature mapping, migration plan
- infra: Docker/compose, deployment notes

## Quick Start (Web)
1. cd apps/web
2. npm install
3. npm run dev

## Quick Start (Backend)
Python is not installed on this machine. Install Python 3.11+ and then:
1. cd apps/backend
2. python -m venv .venv
3. .venv\Scripts\activate
4. pip install -r requirements.txt
5. python manage.py migrate
6. python manage.py runserver
