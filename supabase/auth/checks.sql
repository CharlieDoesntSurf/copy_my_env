-- Run separately in the development project's SQL Editor with two test accounts.
-- The transaction simulates caller identities and always rolls back.
begin;
do $$
declare
  users uuid[];
  test_note uuid;
begin
  select array(select id from auth.users order by id limit 2) into users;
  if cardinality(users) < 2 then
    raise exception 'Create two test users first.';
  end if;
  set local role authenticated;
  perform set_config('request.jwt.claim.sub', users[1]::text, true);
  insert into public.notes (body) values ('Policy check') returning id into test_note;
  if not exists (select from public.notes where id = test_note and user_id = users[1]) then
    raise exception 'Owner cannot read their own note.';
  end if;

  perform set_config('request.jwt.claim.sub', users[2]::text, true);
  if exists (select from public.notes where id = test_note) then
    raise exception 'Another user can see the test note.';
  end if;
  begin
    insert into public.notes (body, user_id) values ('Wrong owner', users[1]);
    raise exception 'Caller could choose another owner.';
  exception when insufficient_privilege then null;
  end;

  set local role anon;
  begin
    perform 1 from public.notes limit 1;
    raise exception 'Signed-out users have table access.';
  exception when insufficient_privilege then null;
  end;
end $$;
rollback;
