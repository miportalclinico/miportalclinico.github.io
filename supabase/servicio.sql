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
-- Roles: 'manager' = Jefatura HME (edita y publica todo) · 'coordinator' = Coordinación HTB · 'reader' = solo ve lo publicado.
-- Quitar a alguien: delete from public.service_members where user_id = (select id from auth.users where email = 'companero@ejemplo.es');
