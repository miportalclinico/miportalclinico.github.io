-- MI Portal Clínico · mejoras de seguridad y rendimiento (2026-12-08)
-- Aplicada con el conector de Supabase. Ni los datos ni los permisos efectivos cambian.

-- 1) Seguridad: estas 3 funciones son disparadores internos; nadie debe poder llamarlas por la API.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
revoke execute on function public.service_guard_people() from public, anon, authenticated;
revoke execute on function public.service_sync_members() from public, anon, authenticated;

-- 2) Rendimiento: (select auth.uid()) se calcula una vez por consulta en lugar de una vez por fila.
--    Las condiciones son exactamente las mismas que antes.
alter policy "Directory access permission" on public.directory using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and (p.is_admin or p.can_access_directory)));
alter policy "Directory access permission" on public.health_areas using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and (p.is_admin or p.can_access_directory)));
alter policy "Directory access permission" on public.hospitals using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and (p.is_admin or p.can_access_directory)));
alter policy "Directory access permission" on public.directory_favorites using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and (p.is_admin or p.can_access_directory)));
alter policy "Directory access permission" on public.user_preferences using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and (p.is_admin or p.can_access_directory)));
alter policy "Directory access permission" on public.directory_history using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and (p.is_admin or p.can_access_directory)));
alter policy "Directory access permission" on public.directory_reports using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and (p.is_admin or p.can_access_directory)));
alter policy "Dictionary editorial read" on public.dictionary_entries using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and (p.is_admin or p.can_manage_dictionary)));
alter policy "Dictionary read proposals" on public.dictionary_proposals using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and (p.is_admin or p.can_manage_dictionary)));
alter policy "Dictionary read history" on public.dictionary_history using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and p.is_admin));
alter policy "History archive restriction" on public.directory_history using (
  (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active and p.is_admin))
  or not exists (
    select 1 from (values (directory_history.old_data), (directory_history.new_data)) s(data)
    where s.data is not null and not (
      exists (select 1 from public.hospitals h where h.id::text = s.data->>'hospital_id' and not h.is_archived)
      or (s.data->>'hospital_id' is null and exists (select 1 from public.health_areas a where a.id::text = s.data->>'health_area_id'))
    )
  )
);

-- 3) Rendimiento: índices para las claves foráneas que no tenían.
create index if not exists dictionary_entries_specialty_id_idx on public.dictionary_entries (specialty_id);
create index if not exists dictionary_permissions_specialty_id_idx on public.dictionary_permissions (specialty_id);
create index if not exists dictionary_proposals_specialty_id_idx on public.dictionary_proposals (specialty_id);
create index if not exists directory_favorites_directory_id_idx on public.directory_favorites (directory_id);
create index if not exists directory_reports_user_id_idx on public.directory_reports (user_id);
create index if not exists directory_updated_by_idx on public.directory (updated_by);
create index if not exists user_onboarding_authorized_by_idx on portal_private.user_onboarding (authorized_by);
create index if not exists user_preferences_preferred_hospital_id_idx on public.user_preferences (preferred_hospital_id);
