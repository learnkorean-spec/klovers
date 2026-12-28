-- Group price written on a seat made from a confirmed "suggest a time".
-- Re, 28 Dec 2026: prices checked against the market and local income. India,
-- Pakistan, Indonesia, Vietnam and the Philippines moved to the first price
-- group, China to the second, and English, Arabic and Hungarian group prices
-- changed. Same numbers as packagePrice() in src/lib/coursePackages.ts.
begin;
create or replace function public.hu_group_price_label(_country text)
 returns text
 language sql
 immutable
 set search_path to 'public'
as $function$
  select case
    when lower(trim(coalesce(_country, ''))) = 'egypt' then '1,750 EGP'
    when lower(trim(_country)) in ('morocco','tunisia','algeria','libya','jordan','lebanon','iraq','syria','sudan','yemen',
                                   'indonesia','vietnam','philippines','india','pakistan') then '$32'
    when lower(trim(_country)) in ('malaysia','china','thailand','brazil','mexico','colombia','argentina','turkey','türkiye') then '$40'
    when lower(trim(_country)) in ('uae','united arab emirates','saudi arabia','qatar','bahrain','oman','kuwait',
                                   'united states','united kingdom','germany','france','canada','australia','japan',
                                   'south korea','korea') then '$50'
    else null
  end
$function$;

create or replace function public.hu_group_price_label(_country text, _course text)
 returns text
 language sql
 immutable
 set search_path to 'public'
as $function$
  select case
    when coalesce(_course, 'hungarian') = 'hungarian' then public.hu_group_price_label(_country)
    when lower(trim(coalesce(_country, ''))) = 'egypt' then case _course when 'english' then '600 EGP' else '1,200 EGP' end
    else case public.hu_group_price_label(_country)
      when '$32' then case _course when 'english' then '$20' else '$25' end
      when '$40' then '$30'
      when '$50' then case _course when 'english' then '$50' else '$60' end
    end
  end
$function$;
commit;
