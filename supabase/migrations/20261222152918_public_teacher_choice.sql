-- Re, 22 Dec 2026: students choose a language and a teacher. Reham is the only teacher for now.
alter table public.teachers
  add column if not exists name_ar text,
  add column if not exists photo_url text,
  add column if not exists languages text[] not null default '{}',
  add column if not exists show_on_site boolean not null default false;

insert into public.teachers (id, full_name, name_ar, email, photo_url, languages, show_on_site, status)
select '00000000-0000-4000-8000-000000000001', 'Reham', 'ريهام', u.email, '/teachers/reham.jpg',
       array['korean','english','arabic','hungarian'], true, 'active'
  from auth.users u join public.user_roles r on r.user_id = u.id and r.role = 'admin'
 order by u.created_at limit 1
on conflict (id) do nothing;

alter table public.enrollments add column if not exists teacher_id uuid
  default '00000000-0000-4000-8000-000000000001' references public.teachers(id);
alter table public.hu_group_seats add column if not exists teacher_id uuid
  default '00000000-0000-4000-8000-000000000001' references public.teachers(id);

-- Only the public fields: the table also holds email and phone.
create or replace function public.public_teachers(_language text)
returns table(id uuid, name text, name_ar text, photo_url text)
language sql stable security definer set search_path to 'public'
as $$
  select t.id, t.full_name, t.name_ar, t.photo_url from public.teachers t
   where t.show_on_site and t.status = 'active' and _language = any (t.languages)
   order by t.created_at
$$;
revoke all on function public.public_teachers(text) from public;
grant execute on function public.public_teachers(text) to anon, authenticated;
