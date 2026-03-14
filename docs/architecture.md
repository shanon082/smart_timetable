# Architecture

## Stack
- Frontend: Next.js (App Router) + TypeScript
- Backend: Django + DRF
- DB: PostgreSQL (recommended)
- Cache / Queue: Redis + Celery
- Storage: local in dev, object storage in prod

## Tenancy
- Single database with tenant scoping (tenant_id on all domain models)
- Memberships for roles per tenant
- Optional custom domains later

## Auth
- JWT (access + refresh) using httpOnly cookies
- Role-based permissions per tenant

## Background Jobs
- Timetable generation runs as Celery tasks
- Conflict detection runs async and stores metadata

## Exports
- CSV/PDF/ICS generated server-side

## Security
- No secrets committed to repo
- Per-tenant data isolation enforced at query layer
