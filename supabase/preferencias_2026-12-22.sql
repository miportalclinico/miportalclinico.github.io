-- MI Portal Clínico · favoritos y preferencias en la cuenta (cuenta.js, window.PCPreferencias)
-- Una fila por usuario y apartado. Solo identificadores públicos de herramientas y opciones de
-- formato, nunca datos de pacientes. Cada usuario ve y cambia solo lo suyo.

create table if not exists public.portal_preferences (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  clave text not null check (clave in ('favoritos', 'recientes', 'analiticas', 'vademecum', 'inhaladores')),
  valor jsonb not null check (jsonb_typeof(valor) = case when clave = 'analiticas' then 'object' else 'array' end
    and octet_length(valor::text) <= 16000),
  primary key (user_id, clave)
);

alter table public.portal_preferences enable row level security;
revoke all on public.portal_preferences from public, anon, authenticated;
-- El dueño lo pone el servidor: no se puede escribir user_id.
grant select on public.portal_preferences to authenticated;
grant insert (clave, valor), update (clave, valor) on public.portal_preferences to authenticated;

create policy "Portal preferences session" on public.portal_preferences as restrictive
  for all to authenticated
  using ((select public.portal_session_allowed()))
  with check ((select public.portal_session_allowed()));

create policy "Portal preferences read own" on public.portal_preferences
  for select to authenticated using (user_id = (select auth.uid()));

create policy "Portal preferences insert own" on public.portal_preferences
  for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active));

create policy "Portal preferences update own" on public.portal_preferences
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active));
