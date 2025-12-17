-- Enable UUIDs
create extension if not exists "uuid-ossp";

-- LEADS TABLE
create table leads (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null,
  owner_id uuid not null,
  stage text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_leads_owner_stage_created
on leads (owner_id, stage, created_at);

-- APPLICATIONS TABLE
create table applications (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null,
  lead_id uuid not null references leads(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_applications_lead
on applications (lead_id);

-- TASKS TABLE
create table tasks (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null,
  related_id uuid not null references applications(id) on delete cascade,
  title text,
  type text not null,
  status text default 'pending',
  due_at timestamptz not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),

  constraint task_type_check
    check (type in ('call', 'email', 'review')),

  constraint task_due_check
    check (due_at >= created_at)
);

create index idx_tasks_due_today
on tasks (due_at);

-- RLS
alter table leads enable row level security;

create policy "read leads for counselor or admin"
on leads
for select
using (
  auth.jwt()->>'role' = 'admin'
  OR owner_id = auth.uid()
  OR owner_id in (
    select ut.user_id
    from user_teams ut
    where ut.team_id in (
      select team_id from user_teams where user_id = auth.uid()
    )
  )
);

create policy "insert leads"
on leads
for insert
with check (
  auth.jwt()->>'role' in ('admin', 'counselor')
);
