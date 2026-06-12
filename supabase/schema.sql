create extension if not exists pgcrypto;

create type wish_status as enum ('active', 'hidden', 'deleted');
create type pocket_bucket as enum ('soon', 'later', 'done');
create type report_reason as enum ('ad', 'contact', 'illegal', 'harassment', 'spam');

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  city text not null check (char_length(city) between 1 and 40),
  job text not null check (char_length(job) between 1 and 40),
  bio text not null check (char_length(bio) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.wishes (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid references public.profiles(id) on delete set null,
  content text not null check (char_length(content) between 1 and 30),
  wish_code text not null unique,
  status wish_status not null default 'active',
  report_count integer not null default 0 check (report_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.pocket_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  wish_id uuid not null references public.wishes(id) on delete cascade,
  bucket pocket_bucket not null default 'soon',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, wish_id)
);

create table public.completion_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  wish_id uuid not null references public.wishes(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  note text check (note is null or char_length(note) <= 200),
  completed_at date not null,
  created_at timestamptz not null default now(),
  unique (user_id, wish_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_id uuid not null,
  reason report_reason not null,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger wishes_set_updated_at
before update on public.wishes
for each row execute function public.set_updated_at();

create trigger pocket_items_set_updated_at
before update on public.pocket_items
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.wishes enable row level security;
alter table public.pocket_items enable row level security;
alter table public.completion_entries enable row level security;
alter table public.reports enable row level security;

create policy "Profiles are readable"
on public.profiles for select
using (true);

create policy "Profiles can be inserted"
on public.profiles for insert
with check (true);

create policy "Active wishes are readable"
on public.wishes for select
using (status = 'active');

create policy "Wishes can be inserted"
on public.wishes for insert
with check (status = 'active');

create policy "Pocket items are readable in MVP"
on public.pocket_items for select
using (true);

create policy "Pocket items can be inserted in MVP"
on public.pocket_items for insert
with check (true);

create policy "Pocket items can be updated in MVP"
on public.pocket_items for update
using (true)
with check (true);

create policy "Completion entries are readable in MVP"
on public.completion_entries for select
using (true);

create policy "Completion entries can be inserted in MVP"
on public.completion_entries for insert
with check (true);

create policy "Reports can be inserted"
on public.reports for insert
with check (true);
