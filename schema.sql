-- Run this once in Supabase: SQL Editor > New query > paste > Run.
-- It creates two tables and the rules that make every reader see ONLY their own rows.

create table if not exists public.books (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id         text not null,
  data       jsonb not null check (octet_length(data::text) < 600000),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.settings (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb not null check (octet_length(data::text) < 100000),
  updated_at timestamptz not null default now()
);

alter table public.books    enable row level security;
alter table public.settings enable row level security;

drop policy if exists "own books" on public.books;
create policy "own books" on public.books
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own settings" on public.settings;
create policy "own settings" on public.settings
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
