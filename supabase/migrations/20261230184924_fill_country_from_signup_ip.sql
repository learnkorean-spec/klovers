create or replace function public.fill_country_from_signup_ip()
returns trigger language plpgsql security definer set search_path = public, auth
as $$
declare c text;
begin
  if new.country is null or btrim(new.country) = '' then
    select nullif(btrim(u.raw_user_meta_data->>'signup_country'), '') into c
      from auth.users u where u.id = new.user_id;
    if c is not null and length(c) <= 60 and c ~ '^[A-Za-z][A-Za-z .,''()-]*$' then
      new.country := c;
    end if;
  end if;
  return new;
end $$;
revoke all on function public.fill_country_from_signup_ip() from public, anon, authenticated;
create trigger trg_profiles_a_country_from_ip
  before insert on public.profiles
  for each row execute function public.fill_country_from_signup_ip();
