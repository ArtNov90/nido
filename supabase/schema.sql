-- =========================================
-- ChargeMentale — Schéma Supabase
-- Coller dans : Supabase → SQL Editor → New Query
-- =========================================

create extension if not exists "pgcrypto";

-- 1. FOYERS
create table if not exists households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

-- 2. MEMBRES
create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  emoji text not null default '😊',
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);

create index if not exists members_user_id_idx on members(user_id);

-- 3. TÂCHES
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

-- 4. ROW LEVEL SECURITY
alter table households enable row level security;
alter table members enable row level security;
alter table tasks enable row level security;

create policy "household_member_access" on households
  for all using (
    id in (select household_id from members where user_id = auth.uid())
  );

create policy "member_same_household" on members
  for all using (
    household_id in (select household_id from members where user_id = auth.uid())
  );

create policy "task_same_household" on tasks
  for all using (
    household_id in (select household_id from members where user_id = auth.uid())
  );

-- 5. DONNÉES DE TEST (décommenter pour tester)
/*
insert into households (id, name) values
  ('00000000-0000-0000-0000-000000000001', 'Foyer Test');

insert into members (id, household_id, name, emoji) values
  ('00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001', 'Arthur', '😊'),
  ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001', 'Léa', '🌸');

insert into tasks (household_id, assigned_to, title, category, is_invisible, due_date) values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', 'Rappeler le médecin', 'Santé', true, current_date),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', 'Payer facture EDF', 'Admin', true, current_date),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'Courses semaine', 'Nourriture', false, current_date),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000010', 'Réparer robinet', 'Maison', false, current_date + 5),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'RDV vétérinaire', 'Animaux', false, current_date + 1);
*/
