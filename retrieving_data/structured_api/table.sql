-- Run once in the SQL Editor of a disposable development project.
begin;
create table public.demo_repos (
  source text not null check (source in ('fixture', 'chrome', 'github')),
  repo_id text not null,
  full_name text not null,
  stars bigint not null check (stars >= 0),
  url text not null,
  retrieved_at timestamptz not null,
  primary key (source, repo_id)
);

alter table public.demo_repos enable row level security;
revoke all on public.demo_repos from public, anon, authenticated, service_role;
grant select, insert, update on public.demo_repos to service_role;
commit;
