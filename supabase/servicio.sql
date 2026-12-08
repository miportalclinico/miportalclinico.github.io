-- MI Portal Clínico · Organización del servicio (área privada)
-- Ejecutar una sola vez en Supabase → SQL Editor. Se puede repetir sin romper nada.
-- Crea: tabla de miembros del servicio, tabla con la planilla compartida, función de rol y reglas RLS.

-- 1. Quién puede usar la organización del servicio y con qué rol
create table if not exists public.service_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('manager','coordinator','reader')),
  created_at timestamptz not null default now()
);

-- 2. Planilla compartida (una sola fila con todo el estado del organizador)
create table if not exists public.service_state (
  id text primary key default 'main' check (id = 'main'),
  data jsonb not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);

alter table public.service_members enable row level security;
alter table public.service_state enable row level security;
revoke all on public.service_members, public.service_state from anon, authenticated;
grant select on public.service_members to authenticated;
grant select, insert, update on public.service_state to authenticated;

-- 3. Rol del usuario actual: los administradores del portal son gestores; el resto, según service_members
create or replace function public.service_role()
returns text
language sql stable security definer
set search_path = ''
as $$
  select case when p.is_admin then 'manager' else m.role end
  from public.profiles p
  left join public.service_members m on m.user_id = p.id
  where p.id = auth.uid() and p.is_active and public.portal_session_allowed()
$$;
revoke all on function public.service_role() from public, anon;
grant execute on function public.service_role() to authenticated;

-- 4. Reglas de acceso
drop policy if exists "Service portal session" on public.service_members;
create policy "Service portal session" on public.service_members as restrictive
  for all to authenticated using ((select public.portal_session_allowed()));

drop policy if exists "Service read own role" on public.service_members;
create policy "Service read own role" on public.service_members
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Service portal session" on public.service_state;
create policy "Service portal session" on public.service_state as restrictive
  for all to authenticated
  using ((select public.portal_session_allowed()))
  with check ((select public.portal_session_allowed()));

drop policy if exists "Service read state" on public.service_state;
create policy "Service read state" on public.service_state
  for select to authenticated using ((select public.service_role()) is not null);

drop policy if exists "Service insert state" on public.service_state;
create policy "Service insert state" on public.service_state
  for insert to authenticated
  with check ((select public.service_role()) in ('manager','coordinator'));

drop policy if exists "Service update state" on public.service_state;
create policy "Service update state" on public.service_state
  for update to authenticated
  using ((select public.service_role()) in ('manager','coordinator'))
  with check ((select public.service_role()) in ('manager','coordinator'));

-- 5. Añadir personas (ejemplos; cambia el correo y ejecútalo cuando lo necesites)
-- insert into public.service_members (user_id, role)
--   select id, 'reader' from auth.users where email = 'companero@ejemplo.es'
--   on conflict (user_id) do update set role = excluded.role;
-- Roles: 'manager' = Jefe de servicio (edita y publica todo) · 'coordinator' = Coordinador HTB · 'reader' = Internista (solo ve lo publicado).
-- Desde diciembre de 2026 no hace falta: el jefe asigna correo y perfil en Profesionales (apartado 6).
-- Quitar a alguien: delete from public.service_members where user_id = (select id from auth.users where email = 'companero@ejemplo.es');

-- 6. Perfiles (diciembre 2026). El jefe de servicio asigna correo y perfil a cada profesional en
--    Profesionales; al guardar, service_members se rellena solo. Perfiles: jefe → 'manager',
--    coordinador HTB → 'coordinator', internista → 'reader'. Los administradores del portal son siempre 'manager'.
alter table public.service_members add column if not exists person_id text;

-- Copia solo con lo publicado, para internistas (la escribe la app del jefe o del coordinador al guardar)
create table if not exists public.service_published (
  id text primary key default 'main' check (id = 'main'),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
-- Datos personales de cada cuenta: historial de sorteos propios y calendario personal
create table if not exists public.service_personal (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (octet_length(data::text) < 1000000),
  updated_at timestamptz not null default now()
);
alter table public.service_published enable row level security;
alter table public.service_personal enable row level security;
revoke all on public.service_published, public.service_personal from anon, authenticated;
grant select, insert, update on public.service_published, public.service_personal to authenticated;

-- Rol y profesional vinculado de la cuenta actual
create or replace function public.service_me()
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object('rol', case when p.is_admin then 'manager' else m.role end, 'persona', m.person_id)
  from public.profiles p
  left join public.service_members m on m.user_id = p.id
  where p.id = auth.uid() and p.is_active and public.portal_session_allowed()
$$;
revoke all on function public.service_me() from public, anon;
grant execute on function public.service_me() to authenticated;

-- La planilla completa (con borradores) solo la leen jefe y coordinador
alter policy "Service read state" on public.service_state
  using ((select public.service_role()) in ('manager','coordinator'));

drop policy if exists "Service portal session" on public.service_published;
create policy "Service portal session" on public.service_published as restrictive
  for all to authenticated
  using ((select public.portal_session_allowed()))
  with check ((select public.portal_session_allowed()));
drop policy if exists "Service read published" on public.service_published;
create policy "Service read published" on public.service_published
  for select to authenticated using ((select public.service_role()) is not null);
drop policy if exists "Service insert published" on public.service_published;
create policy "Service insert published" on public.service_published
  for insert to authenticated with check ((select public.service_role()) in ('manager','coordinator'));
drop policy if exists "Service update published" on public.service_published;
create policy "Service update published" on public.service_published
  for update to authenticated
  using ((select public.service_role()) in ('manager','coordinator'))
  with check ((select public.service_role()) in ('manager','coordinator'));

drop policy if exists "Service portal session" on public.service_personal;
create policy "Service portal session" on public.service_personal as restrictive
  for all to authenticated
  using ((select public.portal_session_allowed()))
  with check ((select public.portal_session_allowed()));
drop policy if exists "Service own personal data" on public.service_personal;
create policy "Service own personal data" on public.service_personal
  for all to authenticated
  using (user_id = (select auth.uid()) and (select public.service_role()) is not null)
  with check (user_id = (select auth.uid()) and (select public.service_role()) is not null);

-- Solo el jefe cambia correos y perfiles
create or replace function public.service_people_access(d jsonb)
returns jsonb
language sql immutable
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', e->>'id', 'email', lower(trim(coalesce(e->>'email',''))), 'perfil', e->>'perfil') order by e->>'id'), '[]'::jsonb)
  from jsonb_array_elements(coalesce(d->'people','[]'::jsonb)) e
  where coalesce(e->>'perfil','') <> ''
$$;

create or replace function public.service_guard_people()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if coalesce(public.service_role(), '') <> 'manager'
     and public.service_people_access(new.data) is distinct from
         public.service_people_access(case when tg_op = 'UPDATE' then old.data else '{}'::jsonb end) then
    raise exception 'Solo el jefe de servicio puede cambiar correos y perfiles' using errcode = '42501';
  end if;
  return new;
end $$;

create or replace function public.service_sync_members()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  with wanted as (
    select distinct on (u.id) u.id as user_id,
      case e->>'perfil' when 'jefe' then 'manager' when 'coordinador' then 'coordinator' else 'reader' end as role,
      e->>'id' as person_id
    from jsonb_array_elements(coalesce(new.data->'people','[]'::jsonb)) e
    join auth.users u on lower(u.email) = lower(trim(e->>'email'))
    where e->>'perfil' in ('jefe','coordinador','internista')
      and coalesce(trim(e->>'email'),'') <> ''
      and (coalesce(e->>'end','') = '' or e->>'end' >= to_char(current_date,'YYYY-MM-DD'))
    order by u.id, e->>'id'
  ), borrar as (
    delete from public.service_members m where not exists (select 1 from wanted w where w.user_id = m.user_id)
  )
  insert into public.service_members (user_id, role, person_id)
  select user_id, role, person_id from wanted
  on conflict (user_id) do update set role = excluded.role, person_id = excluded.person_id;
  return null;
end $$;

create or replace trigger service_state_guard before insert or update on public.service_state
  for each row execute function public.service_guard_people();
create or replace trigger service_state_members after insert or update on public.service_state
  for each row execute function public.service_sync_members();

-- Reparto de preferencias: cada uno recibe solo sus convocatorias y sus propias respuestas
create or replace function public.service_my_preferences()
returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
declare yo text := public.service_me()->>'persona';
begin
  if yo is null then return '[]'::jsonb; end if;
  return coalesce((
    select jsonb_agg(
      (c - 'answers' - 'ranks107' - 'none' - 'grants' - 'history' - 'publications107' - 'list')
      || jsonb_build_object(
        'list', jsonb_build_array(yo),
        'answers', jsonb_build_object(yo, coalesce(c->'answers'->yo, '[]'::jsonb)),
        'none', case when coalesce(c->'none','[]'::jsonb) ? yo then jsonb_build_array(yo) else '[]'::jsonb end,
        'grants', case when c->'grants' ? yo then jsonb_build_object(yo, c->'grants'->yo) else '{}'::jsonb end,
        'history', '[]'::jsonb, 'publications107', '[]'::jsonb)
      || case when c ? 'ranks107' then jsonb_build_object('ranks107', jsonb_build_object(yo, coalesce(c->'ranks107'->yo, '{}'::jsonb))) else '{}'::jsonb end
      order by o)
    from public.service_state s, jsonb_array_elements(coalesce(s.data->'preferences106','[]'::jsonb)) with ordinality as t(c, o)
    where s.id = 'main' and coalesce(c->'list','[]'::jsonb) ? yo), '[]'::jsonb);
end $$;
revoke all on function public.service_my_preferences() from public, anon;
grant execute on function public.service_my_preferences() to authenticated;

create or replace function public.service_save_preference(conv text, ranks jsonb)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  yo text := public.service_me()->>'persona';
  datos jsonb; i int; c jsonb; niveles int; respuestas jsonb; ninguna jsonb;
begin
  if yo is null then raise exception 'Cuenta no vinculada a ningún profesional' using errcode = '42501'; end if;
  select s.data into datos from public.service_state s where s.id = 'main' for update;
  if datos is null then raise exception 'Sin datos' using errcode = 'P0002'; end if;
  select (t.o - 1)::int, t.e into i, c
    from jsonb_array_elements(coalesce(datos->'preferences106','[]'::jsonb)) with ordinality as t(e, o)
    where t.e->>'id' = conv;
  if c is null then raise exception 'Convocatoria no encontrada' using errcode = 'P0002'; end if;
  if not coalesce(c->'list','[]'::jsonb) ? yo then raise exception 'No participas en esta convocatoria' using errcode = '42501'; end if;
  if coalesce((c->>'closed')::boolean, false) then raise exception 'Convocatoria cerrada' using errcode = '22023'; end if;
  if coalesce(c->>'deadline107','') <> '' and to_char(now() at time zone 'Europe/Madrid','YYYY-MM-DD') > c->>'deadline107' then
    raise exception 'Plazo terminado' using errcode = '22023'; end if;
  if not c ? 'ranks107' then raise exception 'Convocatoria pendiente de revisar por el jefe de servicio' using errcode = '22023'; end if;
  if jsonb_typeof(ranks) is distinct from 'object' then raise exception 'Datos no válidos' using errcode = '22023'; end if;
  niveles := greatest(coalesce((c->>'levels107')::int, 1), 1);
  if exists (
    select 1 from jsonb_each(ranks) k
    where jsonb_typeof(k.value) <> 'number'
       or k.value::text !~ '^[0-9]+$'
       or not exists (select 1 from jsonb_array_elements(c->'options') op where op->>'id' = k.key)
  ) or exists (
    select 1 from jsonb_each(ranks) k
    where k.value::text ~ '^[0-9]+$' and (k.value::text::int < 1 or k.value::text::int > niveles)
  ) then raise exception 'Datos no válidos' using errcode = '22023'; end if;
  select coalesce(jsonb_agg(to_jsonb(k.key) order by k.value::text::int, op.o), '[]'::jsonb) into respuestas
    from jsonb_each(ranks) k
    join jsonb_array_elements(c->'options') with ordinality as op(e, o) on op.e->>'id' = k.key;
  select coalesce(jsonb_agg(x), '[]'::jsonb) into ninguna
    from jsonb_array_elements(coalesce(c->'none','[]'::jsonb)) x where x #>> '{}' <> yo;
  if jsonb_array_length(respuestas) = 0 then ninguna := ninguna || to_jsonb(yo); end if;
  c := jsonb_set(c, '{ranks107}', coalesce(c->'ranks107','{}'::jsonb) || jsonb_build_object(yo, ranks));
  c := jsonb_set(c, '{answers}', coalesce(c->'answers','{}'::jsonb) || jsonb_build_object(yo, respuestas));
  c := jsonb_set(c, '{none}', ninguna);
  update public.service_state
    set data = jsonb_set(data, array['preferences106', i::text], c), version = version + 1, updated_at = now(), updated_by = auth.uid()
    where id = 'main';
end $$;
revoke all on function public.service_save_preference(text, jsonb) from public, anon;
grant execute on function public.service_save_preference(text, jsonb) to authenticated;
