-- MI Portal Clínico · bandeja móvil → ordenador (Revisión de tratamientos, «📷 Foto»)
-- Guarda solo el texto de los fármacos leídos, nunca la foto. Cada usuario ve solo lo suyo.
-- Se borra al cargarlo en el ordenador o, si no, a las 8 horas (tarea programada cada 15 minutos).

create table if not exists public.photo_inbox (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 6000),
  created_at timestamptz not null default now()
);
create index if not exists photo_inbox_user_created_idx on public.photo_inbox (user_id, created_at);
create index if not exists photo_inbox_created_idx on public.photo_inbox (created_at);

alter table public.photo_inbox enable row level security;
revoke all on public.photo_inbox from public, anon, authenticated;
-- Solo se puede escribir el texto: el dueño y la hora los pone el servidor.
grant select, delete on public.photo_inbox to authenticated;
grant insert (texto) on public.photo_inbox to authenticated;

drop policy if exists "Photo inbox portal session" on public.photo_inbox;
create policy "Photo inbox portal session" on public.photo_inbox as restrictive
  for all to authenticated
  using ((select public.portal_session_allowed()))
  with check ((select public.portal_session_allowed()));

drop policy if exists "Photo inbox read own" on public.photo_inbox;
create policy "Photo inbox read own" on public.photo_inbox
  for select to authenticated
  using (user_id = (select auth.uid()) and created_at > now() - interval '8 hours');

drop policy if exists "Photo inbox delete own" on public.photo_inbox;
create policy "Photo inbox delete own" on public.photo_inbox
  for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Photo inbox insert own" on public.photo_inbox;
create policy "Photo inbox insert own" on public.photo_inbox
  for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active));

-- Como mucho 20 lecturas pendientes por usuario: al llegar otra se quitan las más antiguas.
create or replace function portal_private.photo_inbox_trim()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.photo_inbox where id in (
    select id from public.photo_inbox where user_id = new.user_id order by created_at desc offset 20);
  return null;
end $$;
revoke all on function portal_private.photo_inbox_trim() from public, anon, authenticated;
drop trigger if exists photo_inbox_trim on public.photo_inbox;
create trigger photo_inbox_trim after insert on public.photo_inbox
  for each row execute function portal_private.photo_inbox_trim();

create extension if not exists pg_cron;
select cron.schedule('photo-inbox-expire', '*/15 * * * *',
  $$delete from public.photo_inbox where created_at < now() - interval '8 hours'$$);
