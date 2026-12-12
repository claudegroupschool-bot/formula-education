-- Formula Education: security hardening (run after schema.sql).
-- 1) login and code guessing are locked after many wrong tries
-- 2) sessions expire after 60 days
-- 3) a student can no longer give himself course access, remove device limits or delete his record
-- 4) nobody becomes admin by registering; only an admin can make admins
-- 5) size limits on what a student may save

create table if not exists public.fe_fails (
  k text not null,
  at timestamptz not null default now()
);
create index if not exists fe_fails_k_at on public.fe_fails (k, at);
alter table public.fe_fails enable row level security;
revoke all on public.fe_fails from anon, authenticated;

create index if not exists sessions_account on public.sessions (account);

-- too many wrong tries for this key in the last 15 minutes?
create or replace function public.fe_locked(p_k text, p_max int) returns boolean
language sql security definer set search_path = public stable as $$
  select count(*) >= p_max from fe_fails where k = p_k and at > now() - interval '15 minutes'
$$;

create or replace function public.fe_who(tok text) returns public.accounts
language sql security definer set search_path = public, extensions stable as $$
  select a.* from sessions s join accounts a on a.id = s.account
  where s.token = tok and s.created_at > now() - interval '60 days'
$$;

create or replace function public.fe_new_session(acc uuid) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare t text := encode(gen_random_bytes(24), 'hex');
begin
  delete from sessions where created_at < now() - interval '60 days';
  delete from fe_fails where at < now() - interval '1 day';
  insert into sessions(token, account) values (t, acc);
  return t;
end $$;

-- errors are returned (not raised) so the record of a wrong try is kept
create or replace function public.fe_login(p_login text, p_pass text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts; l text := lower(trim(coalesce(p_login, '')));
begin
  if fe_locked('login:' || l, 8) then return jsonb_build_object('error', 'locked'); end if;
  select * into a from accounts where login = l;
  if a.id is null or a.pass <> crypt(coalesce(p_pass, ''), a.pass) then
    insert into fe_fails(k) values ('login:' || l);
    perform pg_sleep(0.5);
    return jsonb_build_object('error', 'bad_login');
  end if;
  delete from fe_fails where k = 'login:' || l;
  return jsonb_build_object('token', fe_new_session(a.id), 'id', a.id, 'role', a.role, 'name', a.name, 'login', a.login);
end $$;

create or replace function public.fe_register(p_login text, p_pass text, p_name text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts; l text := lower(trim(coalesce(p_login, '')));
begin
  if l !~ '^[a-z0-9._-]{3,32}$' then raise exception 'bad_login_format'; end if;
  if length(coalesce(p_pass, '')) < 6 or length(p_pass) > 200 then raise exception 'short_pass'; end if;
  if length(trim(coalesce(p_name, ''))) < 2 or length(p_name) > 80 then raise exception 'need_name'; end if;
  if exists (select 1 from accounts where login = l) then raise exception 'login_taken'; end if;
  if (select count(*) from accounts where created_at > now() - interval '10 minutes') >= 80 then raise exception 'busy'; end if;
  insert into accounts(login, pass, name, role) values (l, crypt(p_pass, gen_salt('bf')), trim(p_name), 'student') returning * into a;
  return jsonb_build_object('token', fe_new_session(a.id), 'id', a.id, 'role', a.role, 'name', a.name, 'login', a.login);
end $$;

create or replace function public.fe_can_write(a public.accounts, p_coll text, p_id text) returns boolean
language sql immutable set search_path = public as $$
  select a.id is not null and (a.role = 'admin' or (p_coll in ('subs','gplayers') and p_id = a.id::text))
$$;

-- ids of the devices in a subs record
create or replace function public.fe_dev_ids(d jsonb) returns jsonb
language sql immutable set search_path = public as $$
  select case when jsonb_typeof(d->'devices') = 'array'
    then coalesce((select jsonb_agg(x->'id') from jsonb_array_elements(d->'devices') x), '[]'::jsonb)
    else '[]'::jsonb end
$$;

-- what a student may change in his own subs record
create or replace function public.fe_subs_ok(old jsonb, new jsonb) returns boolean
language plpgsql security definer set search_path = public stable as $$
declare oc jsonb := coalesce(old->'codes', '[]'::jsonb); nc jsonb := coalesce(new->'codes', '[]'::jsonb);
  mx int := coalesce((select (data->>'maxDevices')::int from docs where coll = 'settings' and id = 'main'), 0);
  od int := jsonb_array_length(fe_dev_ids(coalesce(old, '{}'::jsonb))); nd int := jsonb_array_length(fe_dev_ids(new));
begin
  if jsonb_typeof(nc) <> 'array' or not (nc <@ oc) then return false; end if;       -- codes only via fe_redeem
  if not (fe_dev_ids(coalesce(old, '{}'::jsonb)) <@ fe_dev_ids(new)) then return false; end if; -- devices only reset by admin
  if mx > 0 and nd > greatest(mx, od) then return false; end if;
  return true;
end $$;

create or replace function public.fe_put(tok text, p_coll text, p_id text, p_data jsonb, p_merge boolean) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts := fe_who(tok); old jsonb; nw jsonb;
begin
  if not fe_can_write(a, p_coll, p_id) then raise exception 'denied'; end if;
  if p_coll !~ '^[A-Za-z]{1,20}$' or length(p_id) > 200 then raise exception 'bad_path'; end if;
  select data into old from docs where coll = p_coll and id = p_id;
  if p_merge and old is null then raise exception 'not_found'; end if;
  nw := case when p_merge then old || p_data else p_data end;
  if a.role <> 'admin' then
    if length(nw::text) > 300000 then raise exception 'too_big'; end if;
    if p_coll = 'subs' and not fe_subs_ok(old, nw) then raise exception 'denied'; end if;
  end if;
  insert into docs(coll, id, data) values (p_coll, p_id, nw)
    on conflict (coll, id) do update set data = excluded.data, updated_at = now();
end $$;

create or replace function public.fe_del(tok text, p_coll text, p_id text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts := fe_who(tok);
begin
  if not fe_can_write(a, p_coll, p_id) then raise exception 'denied'; end if;
  if a.role <> 'admin' and p_coll = 'subs' then raise exception 'denied'; end if;
  delete from docs where coll = p_coll and id = p_id;
end $$;

-- a student enters a course code: checked here, not in the browser
create or replace function public.fe_redeem(tok text, p_code text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts := fe_who(tok); h text; k text;
begin
  if a.id is null then return jsonb_build_object('error', 'denied'); end if;
  k := 'code:' || a.id;
  if fe_locked(k, 10) then return jsonb_build_object('error', 'locked'); end if;
  h := encode(digest(convert_to(coalesce(p_code, ''), 'UTF8'), 'sha256'), 'hex');
  if not exists (select 1 from docs where coll = 'codes' and id = h and coalesce(data->>'active', 'true') <> 'false') then
    insert into fe_fails(k) values (k);
    perform pg_sleep(0.5);
    return jsonb_build_object('error', 'bad_code');
  end if;
  insert into docs(coll, id, data) values ('subs', a.id::text, jsonb_build_object('name', a.name, 'codes', jsonb_build_array(h), 'l', '{}'::jsonb))
  on conflict (coll, id) do update set updated_at = now(), data = jsonb_set(docs.data, '{codes}',
    case when coalesce(docs.data->'codes', '[]'::jsonb) @> jsonb_build_array(h) then coalesce(docs.data->'codes', '[]'::jsonb)
         else coalesce(docs.data->'codes', '[]'::jsonb) || jsonb_build_array(h) end);
  return jsonb_build_object('ok', true, 'hash', h);
end $$;

revoke execute on function public.fe_who(text), public.fe_new_session(uuid), public.fe_can_write(public.accounts, text, text),
  public.fe_locked(text, int), public.fe_dev_ids(jsonb), public.fe_subs_ok(jsonb, jsonb), public.fe_is_admin(text)
  from public, anon, authenticated;
grant execute on function public.fe_redeem(text, text) to anon, authenticated;
grant execute on function public.fe_is_admin(text) to service_role;

-- Old unused tables from an earlier plan: close them to the outside.
do $$ declare r record; begin
  for r in select p.oid::regprocedure as f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef and p.proname not like 'fe\_%'
  loop execute format('revoke execute on function %s from public, anon', r.f); end loop;
end $$;
