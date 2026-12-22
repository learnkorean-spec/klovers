-- A pool of private Google Meet rooms: each new private student gets the next free one.
create table public.private_rooms (
  meeting_url text primary key check (meeting_url like 'https://meet.google.com/%'),
  student_id uuid unique references public.teacher_students(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.private_rooms enable row level security;

insert into public.private_rooms (meeting_url) values
  ('https://meet.google.com/sug-yprm-nee'), ('https://meet.google.com/voi-gtun-ppx'),
  ('https://meet.google.com/yjy-otfk-zcp'), ('https://meet.google.com/pyi-nafi-qnn'),
  ('https://meet.google.com/ktt-ftbr-qsu'), ('https://meet.google.com/vdb-uchy-wau'),
  ('https://meet.google.com/jxu-vwgm-dmj'), ('https://meet.google.com/cpi-tcdm-fut');

create function public.fn_assign_private_room(_student uuid)
returns text language plpgsql security definer set search_path = public as $$
declare url text;
begin
  select meeting_url into url from teacher_students where id = _student for update;
  if not found or url is not null then return url; end if;
  select meeting_url into url from private_rooms where student_id is null
    order by created_at, meeting_url limit 1 for update skip locked;
  if url is null then return null; end if;
  update private_rooms set student_id = _student where meeting_url = url;
  update teacher_students set meeting_url = url where id = _student;
  return url;
end $$;
revoke all on function public.fn_assign_private_room(uuid) from public, anon, authenticated;
grant execute on function public.fn_assign_private_room(uuid) to service_role;

-- When the "how to book" message went into the student's group, so it goes once.
alter table public.teacher_students add column if not exists booking_invite_sent_at timestamptz;
