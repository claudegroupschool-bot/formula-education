-- Formula Education: trial tests (UBT format). The answer key is private (coll 'tkey'),
-- answers are scored here, and students cannot change their own scores.

-- per-question points, UBT rules: single 1; several answers 2 (one mistake 1); matching 2 (one mistake 1)
create or replace function public.fe_trial_pts(ty text, k text, a text) returns int
language plpgsql immutable set search_path = public as $$
declare ks text[]; as_ text[]; err int; kp jsonb := '{}'; ap jsonb := '{}'; m text[];
begin
  a := upper(coalesce(a, ''));
  if ty = 'm' then
    ks := array(select distinct x from regexp_split_to_table(regexp_replace(k, '[^A-Z]', '', 'g'), '') x where x <> '');
    as_ := array(select distinct x from regexp_split_to_table(regexp_replace(a, '[^A-Z]', '', 'g'), '') x where x <> '');
    if cardinality(as_) = 0 then return 0; end if;
    err := (select count(*) from unnest(ks) x where not x = any(as_)) + (select count(*) from unnest(as_) x where not x = any(ks));
    return case when err = 0 then 2 when err = 1 then 1 else 0 end;
  elsif ty = 'c' then
    for m in select regexp_matches(k, '([0-9]+)[^0-9A-Z]*([A-Z])', 'g') loop kp := kp || jsonb_build_object(m[1], m[2]); end loop;
    for m in select regexp_matches(a, '([0-9]+)[^0-9A-Z]*([A-Z])', 'g') loop ap := ap || jsonb_build_object(m[1], m[2]); end loop;
    err := (select count(*) from jsonb_each_text(kp) e where ap->>e.key is distinct from e.value);
    return case when err = 0 then 2 when err = 1 then 1 else 0 end;
  else
    return case when regexp_replace(a, '[^A-Z]', '', 'g') = regexp_replace(upper(k), '[^A-Z]', '', 'g') and a <> '' then 1 else 0 end;
  end if;
end $$;

create or replace function public.fe_trial(tok text, p_lesson text, p_ans jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare a accounts := fe_who(tok); ld jsonb; kd jsonb; sd jsonb; prev jsonb; used int; tries int;
  e record; ty text; p int; mx int; total int := 0; maxs int := 0; tp jsonb := '{}'; best int; entry jsonb;
begin
  if a.id is null then return jsonb_build_object('error', 'denied'); end if;
  select data into ld from docs where coll = 'lessons' and id = p_lesson;
  if ld is null or coalesce(ld->>'trial', 'false') <> 'true' then return jsonb_build_object('error', 'not_trial'); end if;
  if a.role <> 'admin' and coalesce(ld->>'open', 'true') = 'false' then return jsonb_build_object('error', 'denied'); end if;
  select data into kd from docs where coll = 'tkey' and id = p_lesson;
  if kd is null or jsonb_typeof(kd->'k') <> 'object' then return jsonb_build_object('error', 'no_key'); end if;
  if jsonb_typeof(p_ans) <> 'object' or length(p_ans::text) > 20000 then return jsonb_build_object('error', 'denied'); end if;
  select data into sd from docs where coll = 'subs' and id = a.id::text for update;
  prev := coalesce(sd->'l'->p_lesson, '{}'::jsonb);
  used := coalesce((prev->'t'->>2)::int, 0);
  tries := coalesce(nullif(ld->>'tTries', '')::int, 0);
  if a.role <> 'admin' and tries > 0 and used >= tries then return jsonb_build_object('error', 'no_tries'); end if;
  for e in select key, value from jsonb_each_text(kd->'k') loop
    ty := coalesce(kd->'ty'->>e.key, 's');
    mx := case when ty in ('m', 'c') then 2 else 1 end;
    p := fe_trial_pts(ty, e.value, p_ans->>e.key);
    total := total + p; maxs := maxs + mx;
    tp := tp || jsonb_build_object(e.key, p);
  end loop;
  best := greatest(total, coalesce((prev->'t'->>0)::int, 0));
  entry := prev || jsonb_build_object('t', jsonb_build_array(best, maxs, used + 1), 'tl', total, 'tp', tp, 'ta', p_ans, 'tat', (extract(epoch from now()) * 1000)::bigint);
  if sd is null then
    insert into docs(coll, id, data) values ('subs', a.id::text, jsonb_build_object('name', a.name, 'codes', '[]'::jsonb, 'l', jsonb_build_object(p_lesson, entry)));
  else
    update docs set updated_at = now(),
      data = jsonb_set(data || jsonb_build_object('l', coalesce(data->'l', '{}'::jsonb)), array['l', p_lesson], entry)
      where coll = 'subs' and id = a.id::text;
  end if;
  return jsonb_build_object('entry', entry, 'score', total, 'max', maxs);
end $$;

-- a student's own save may not touch trial results: they are copied back from the server copy
create or replace function public.fe_subs_fix(old jsonb, nw jsonb) returns jsonb
language plpgsql immutable set search_path = public as $$
declare k text; r jsonb;
begin
  if jsonb_typeof(nw->'l') = 'object' then
    for k in select jsonb_object_keys(nw->'l') loop
      if jsonb_typeof(nw->'l'->k) = 'object' then
        nw := jsonb_set(nw, array['l', k], (nw->'l'->k) - 't' - 'tl' - 'tp' - 'ta' - 'tat');
      end if;
    end loop;
  end if;
  if old is not null and jsonb_typeof(old->'l') = 'object' then
    for k in select jsonb_object_keys(old->'l') loop
      r := old->'l'->k;
      if jsonb_typeof(r) = 'object' and r ? 't' then
        if jsonb_typeof(nw->'l') <> 'object' or nw->'l' is null then nw := nw || jsonb_build_object('l', '{}'::jsonb); end if;
        nw := jsonb_set(nw, array['l', k], coalesce(case when jsonb_typeof(nw->'l'->k) = 'object' then nw->'l'->k end, '{}'::jsonb)
          || jsonb_strip_nulls(jsonb_build_object('t', r->'t', 'tl', r->'tl', 'tp', r->'tp', 'ta', r->'ta', 'tat', r->'tat')));
      end if;
    end loop;
  end if;
  return nw;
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
    if p_coll = 'subs' then
      if not fe_subs_ok(old, nw) then raise exception 'denied'; end if;
      nw := fe_subs_fix(old, nw);
    end if;
  end if;
  insert into docs(coll, id, data) values (p_coll, p_id, nw)
    on conflict (coll, id) do update set data = excluded.data, updated_at = now();
end $$;

revoke execute on function public.fe_trial_pts(text, text, text), public.fe_subs_fix(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.fe_trial(text, text, jsonb) to anon, authenticated;
