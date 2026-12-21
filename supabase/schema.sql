-- Optional Supabase (PostgreSQL) Schema for Cloud Sync & Multi-Device Accounts
-- Row Level Security (RLS) ensures every user can only read/write their own records.

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  language text not null default 'en' check (language in ('en', 'ur', 'ar')),
  theme text not null default 'dark' check (theme in ('light', 'dark')),
  madhab text not null default 'Hanafi',
  city text not null default 'Makkah',
  country text not null default 'Saudi Arabia',
  latitude double precision not null default 21.4225,
  longitude double precision not null default 39.8262,
  calc_method integer not null default 4,
  hijri_offset integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  mode text not null default 'general',
  language text not null default 'en',
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.prayer_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  fajr boolean not null default false,
  dhuhr boolean not null default false,
  asr boolean not null default false,
  maghrib boolean not null default false,
  isha boolean not null default false,
  tahajjud boolean not null default false,
  unique (user_id, log_date)
);

create table if not exists public.qaza_records (
  user_id uuid primary key references auth.users(id) on delete cascade,
  fajr integer not null default 0,
  dhuhr integer not null default 0,
  asr integer not null default 0,
  maghrib integer not null default 0,
  isha integer not null default 0,
  witr integer not null default 0,
  completed_total integer not null default 0,
  missed_fasts integer not null default 0,
  completed_fasts integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.zakat_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  record_date date not null,
  currency text not null default 'USD',
  nisab_type text not null,
  net_wealth numeric not null,
  zakat_due numeric not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.user_preferences enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.prayer_logs enable row level security;
alter table public.qaza_records enable row level security;
alter table public.zakat_history enable row level security;

create policy "Users manage own preferences" on public.user_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own chats" on public.ai_conversations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own prayer logs" on public.prayer_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own qaza records" on public.qaza_records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own zakat history" on public.zakat_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
