# LearnLynk Technical Assignment

This repository contains my solution for the LearnLynk technical test.
The goal was to design a simple, clear implementation for an admissions CRM MVP.

## Structure

- `sql/schema.sql` — Database schema, constraints, indexes, and RLS policies
- `supabase/functions/create-task.ts` — Edge function to create tasks
- `app/dashboard/today/page.tsx` — Next.js page showing today's tasks

## Features Implemented

- Relational schema for leads, applications, and tasks
- Proper foreign keys and indexes for common queries
- Row Level Security policies for counselor/admin access
- Supabase Edge Function with validation and realtime event
- Mini dashboard to view and complete tasks due today

## Assumptions

- Supabase auth JWT includes a `role` field (`admin` or `counselor`)
- Supabase client is initialized at `@/lib/supabase`
- Tasks belong to applications (via `related_id`)
- Multi-tenant setup via `tenant_id`

## Notes

- The SQL and Edge Function are written to be directly executable in Supabase
- Deployment was not required for this assignment
- Focus was placed on clarity, correctness, and maintainability
