-- Approved by Re, 24 Dec 2026. Class room links are for the people in the class:
-- group rooms for members, trial rooms through the booking's private link
-- (trial_room_by_token), the shared class link for students in a class.
-- Trial times stay public through get_trial_availability, which returns no link.
drop policy "Authenticated users can read pkg_groups" on public.pkg_groups;
create policy "Members and admins read pkg_groups" on public.pkg_groups for select to authenticated
  using (public.has_role((select auth.uid()), 'admin'::app_role) or exists (select 1 from public.pkg_group_members m where m.group_id = pkg_groups.id and m.user_id = (select auth.uid())));
alter function public.get_trial_availability(text) security definer;
drop policy "Anyone can read active trial slots" on public.trial_slots;
create policy "Admins read trial_slots" on public.trial_slots for select to authenticated
  using (public.has_role((select auth.uid()), 'admin'::app_role));
drop policy "Anyone can read app_settings" on public.app_settings;
create policy "Public settings" on public.app_settings for select to public
  using (key not in ('calendar_script_url','zoom_meeting_url'));
create policy "Class link for admins and students in a class" on public.app_settings for select to authenticated
  using (public.has_role((select auth.uid()), 'admin'::app_role) or (key = 'zoom_meeting_url' and (
    exists (select 1 from public.pkg_group_members m where m.user_id = (select auth.uid()) and m.member_status = 'active')
    or exists (select 1 from public.enrollments e where e.user_id = (select auth.uid()) and e.approval_status = 'APPROVED' and e.deleted_at is null))));
