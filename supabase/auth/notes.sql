-- Run once in a fresh development project. Stop if public.notes already exists.
begin;

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500 and body ~ '[^[:space:]]'),
  created_at timestamptz not null default now()
);

create index notes_by_owner_date on public.notes (user_id, created_at desc);
alter table public.notes enable row level security;

-- A browser supplies only the text. Postgres fills in the identity and timestamps.
revoke all on public.notes from public, anon, authenticated;
grant select, insert (body) on public.notes to authenticated;

create policy "Read my notes" on public.notes
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Write my notes" on public.notes
  for insert to authenticated with check ((select auth.uid()) = user_id);

commit;
