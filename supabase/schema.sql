-- Formula Education: data, accounts and access functions.
-- The first account registered on the site becomes the admin.
create extension if not exists pgcrypto;

create table if not exists public.docs (
  coll text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (coll, id)
);
alter table public.docs replica identity full;

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  login text not null unique,
  pass text not null,
  name text not null default '',
  role text not null default 'student' check (role in ('admin','student')),
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  token text primary key,
  account uuid not null references public.accounts(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.docs enable row level security;
alter table public.accounts enable row level security;
alter table public.sessions enable row level security;

-- Everyone may read the public collections. Private ones (codeText, gameKey) only through fe_private.
drop policy if exists docs_public_read on public.docs;
create policy docs_public_read on public.docs for select to anon, authenticated
  using (coll in ('lessons','courses','sections','settings','codes','blocks','subs','game','games','gplayers'));

revoke all on public.accounts, public.sessions from anon, authenticated;
revoke insert, update, delete on public.docs from anon, authenticated;
grant select on public.docs to anon, authenticated;

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename='docs') then
    alter publication supabase_realtime add table public.docs;
  end if;
end $$;

-- who is calling
create or replace function public.fe_who(tok text) returns public.accounts
language sql security definer set search_path = public, extensions stable as $$
  select a.* from sessions s join accounts a on a.id = s.account where s.token = tok
$$;

create or replace function public.fe_new_session(acc uuid) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare t text := encode(gen_random_bytes(24), 'hex');
begin insert into sessions(token, account) values (t, acc); return t; end $$;

create or replace function public.fe_login(p_login text, p_pass text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts;
begin
  select * into a from accounts where login = lower(trim(p_login));
  if a.id is null or a.pass <> crypt(p_pass, a.pass) then
    perform pg_sleep(0.5); raise exception 'bad_login';
  end if;
  return jsonb_build_object('token', fe_new_session(a.id), 'id', a.id, 'role', a.role, 'name', a.name, 'login', a.login);
end $$;

create or replace function public.fe_register(p_login text, p_pass text, p_name text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts; l text := lower(trim(p_login));
begin
  if l !~ '^[a-z0-9._-]{3,32}$' then raise exception 'bad_login_format'; end if;
  if length(p_pass) < 6 then raise exception 'short_pass'; end if;
  if length(trim(coalesce(p_name,''))) < 2 then raise exception 'need_name'; end if;
  if exists (select 1 from accounts where login = l) then raise exception 'login_taken'; end if;
  insert into accounts(login, pass, name, role) values (l, crypt(p_pass, gen_salt('bf')), trim(p_name),
    case when exists (select 1 from accounts where role = 'admin') then 'student' else 'admin' end) returning * into a;
  return jsonb_build_object('token', fe_new_session(a.id), 'id', a.id, 'role', a.role, 'name', a.name, 'login', a.login);
end $$;

create or replace function public.fe_me(tok text) returns jsonb
language plpgsql security definer set search_path = public, extensions stable as $$
declare a accounts := fe_who(tok);
begin
  if a.id is null then return null; end if;
  return jsonb_build_object('id', a.id, 'role', a.role, 'name', a.name, 'login', a.login);
end $$;

create or replace function public.fe_logout(tok text) returns void
language sql security definer set search_path = public as $$ delete from sessions where token = tok $$;

create or replace function public.fe_change_pass(tok text, p_old text, p_new text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts := fe_who(tok);
begin
  if a.id is null or a.pass <> crypt(p_old, a.pass) then raise exception 'bad_login'; end if;
  if length(p_new) < 6 then raise exception 'short_pass'; end if;
  update accounts set pass = crypt(p_new, gen_salt('bf')) where id = a.id;
end $$;

-- may this account write coll/id?
create or replace function public.fe_can_write(a public.accounts, p_coll text, p_id text) returns boolean
language sql immutable as $$
  select a.id is not null and (a.role = 'admin' or (p_coll in ('subs','gplayers') and p_id = a.id::text))
$$;

create or replace function public.fe_put(tok text, p_coll text, p_id text, p_data jsonb, p_merge boolean) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts := fe_who(tok);
begin
  if not fe_can_write(a, p_coll, p_id) then raise exception 'denied'; end if;
  if p_coll !~ '^[A-Za-z]{1,20}$' or length(p_id) > 200 then raise exception 'bad_path'; end if;
  if p_merge then
    update docs set data = data || p_data, updated_at = now() where coll = p_coll and id = p_id;
    if not found then raise exception 'not_found'; end if;
  else
    insert into docs(coll, id, data) values (p_coll, p_id, p_data)
      on conflict (coll, id) do update set data = excluded.data, updated_at = now();
  end if;
end $$;

create or replace function public.fe_del(tok text, p_coll text, p_id text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts := fe_who(tok);
begin
  if not fe_can_write(a, p_coll, p_id) then raise exception 'denied'; end if;
  delete from docs where coll = p_coll and id = p_id;
end $$;

-- private collections, admins only
create or replace function public.fe_private(tok text, p_coll text) returns setof public.docs
language plpgsql security definer set search_path = public, extensions stable as $$
declare a accounts := fe_who(tok);
begin
  if a.id is null or a.role <> 'admin' then raise exception 'denied'; end if;
  return query select * from docs where coll = p_coll;
end $$;

-- account management, admins only
create or replace function public.fe_accounts(tok text) returns jsonb
language plpgsql security definer set search_path = public, extensions stable as $$
declare a accounts := fe_who(tok);
begin
  if a.id is null or a.role <> 'admin' then raise exception 'denied'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'login', login, 'name', name, 'role', role, 'at', created_at) order by role, created_at) from accounts), '[]'::jsonb);
end $$;

create or replace function public.fe_add_account(tok text, p_login text, p_pass text, p_name text, p_role text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts := fe_who(tok); l text := lower(trim(p_login));
begin
  if a.id is null or a.role <> 'admin' then raise exception 'denied'; end if;
  if l !~ '^[a-z0-9._-]{3,32}$' then raise exception 'bad_login_format'; end if;
  if length(p_pass) < 6 then raise exception 'short_pass'; end if;
  if exists (select 1 from accounts where login = l) then raise exception 'login_taken'; end if;
  insert into accounts(login, pass, name, role) values (l, crypt(p_pass, gen_salt('bf')), trim(coalesce(p_name,'')), case when p_role = 'admin' then 'admin' else 'student' end);
end $$;

create or replace function public.fe_set_account(tok text, p_id uuid, p_role text, p_pass text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts := fe_who(tok);
begin
  if a.id is null or a.role <> 'admin' then raise exception 'denied'; end if;
  if p_id = a.id and p_role is not null and p_role <> 'admin' then raise exception 'self_demote'; end if;
  if p_role in ('admin','student') then update accounts set role = p_role where id = p_id; end if;
  if p_pass is not null and p_pass <> '' then
    if length(p_pass) < 6 then raise exception 'short_pass'; end if;
    update accounts set pass = crypt(p_pass, gen_salt('bf')) where id = p_id;
    delete from sessions where account = p_id;
  end if;
end $$;

create or replace function public.fe_del_account(tok text, p_id uuid) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts := fe_who(tok);
begin
  if a.id is null or a.role <> 'admin' or p_id = a.id then raise exception 'denied'; end if;
  delete from docs where coll in ('subs','gplayers') and id = p_id::text;
  delete from accounts where id = p_id;
end $$;

-- used by the upload function (service role) to check an admin token
create or replace function public.fe_is_admin(tok text) returns boolean
language sql security definer set search_path = public, extensions stable as $$
  select coalesce((fe_who(tok)).role = 'admin', false)
$$;

revoke execute on function public.fe_who(text), public.fe_new_session(uuid), public.fe_can_write(public.accounts, text, text) from public, anon, authenticated;
grant execute on function public.fe_login(text,text), public.fe_register(text,text,text), public.fe_me(text), public.fe_logout(text),
  public.fe_change_pass(text,text,text), public.fe_put(text,text,text,jsonb,boolean), public.fe_del(text,text,text),
  public.fe_private(text,text), public.fe_accounts(text), public.fe_add_account(text,text,text,text,text),
  public.fe_set_account(text,uuid,text,text), public.fe_del_account(text,uuid), public.fe_is_admin(text) to anon, authenticated;

-- storage for files uploaded from the site
insert into storage.buckets (id, name, public, file_size_limit)
values ('files', 'files', true, 52428800)
on conflict (id) do update set public = true, file_size_limit = 52428800;
