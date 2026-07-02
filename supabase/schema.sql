-- =========================================
-- Nido — Schéma Supabase complet
-- Coller dans : Supabase → SQL Editor → New Query
-- =========================================

create extension if not exists "pgcrypto";

-- 1. FOYERS
create table if not exists households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text unique,
  created_at timestamptz default now()
);

-- 2. MEMBRES
create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  emoji text not null default '😊',
  user_id uuid references auth.users(id) on delete set null,
  xp integer not null default 0,
  created_at timestamptz default now()
);

create index if not exists members_user_id_idx on members(user_id);

-- 3. QUÊTES (tasks)
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  assigned_to uuid not null references members(id) on delete cascade,
  title text not null,
  category text not null default 'Autre',
  is_invisible boolean not null default false,
  due_date date,
  completed_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists tasks_household_due_idx on tasks(household_id, due_date);

-- 4. TEMPLATES DE TÂCHES
create table if not exists task_templates (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  title text not null,
  category text not null default 'Autre',
  is_invisible boolean not null default false,
  created_at timestamptz default now()
);

create index if not exists task_templates_household_idx on task_templates(household_id);

-- 5. ROW LEVEL SECURITY
alter table households enable row level security;
alter table members enable row level security;
alter table tasks enable row level security;
alter table task_templates enable row level security;

-- Membres : accès au foyer dont on fait partie
create policy "household_member_access" on households
  for all using (
    id in (select household_id from members where user_id = auth.uid())
  );

-- Permettre de chercher un foyer par code d'invitation (pour rejoindre)
create policy "find_household_by_invite_code" on households
  for select using (true);

create policy "member_same_household" on members
  for all using (
    household_id in (select household_id from members where user_id = auth.uid())
  );

create policy "task_same_household" on tasks
  for all using (
    household_id in (select household_id from members where user_id = auth.uid())
  );

create policy "template_same_household" on task_templates
  for all using (
    household_id in (select household_id from members where user_id = auth.uid())
  );
