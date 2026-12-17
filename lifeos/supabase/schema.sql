-- LifeOS schema. Every row belongs to the signed-in user (row-level security).
-- Column names are the snake_case form of the TypeScript fields in src/lib/types.ts.

create table if not exists settings (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  name text not null default '',
  currency text not null default 'EUR',
  weekly_workout_target int not null default 4,
  monthly_budget numeric not null default 1000,
  demo_mode boolean not null default false
);

create table if not exists tasks (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  notes text,
  due_date date not null,
  priority text not null check (priority in ('low','medium','high')),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists events (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  date date not null,
  start_time text not null,
  end_time text not null,
  category text not null check (category in ('work','personal','health','social')),
  created_at timestamptz not null default now()
);

create table if not exists transactions (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  type text not null check (type in ('income','expense')),
  amount numeric not null check (amount >= 0),
  category text not null,
  description text not null,
  date date not null,
  created_at timestamptz not null default now()
);

create table if not exists goals (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  category text not null,
  current numeric not null default 0,
  target numeric not null,
  unit text not null,
  deadline date not null,
  created_at timestamptz not null default now()
);

create table if not exists habits (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  target_per_week int not null default 7,
  completions date[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists workouts (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  type text not null,
  date date not null,
  duration_min int not null,
  calories int not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['settings','tasks','events','transactions','goals','habits','workouts'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "own rows" on %I', t);
    execute format('create policy "own rows" on %I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;
