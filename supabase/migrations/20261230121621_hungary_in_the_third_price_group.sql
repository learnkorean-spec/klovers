-- Hungary added to the third price group (Re, 30 Dec 2026): Hungarian group $50,
-- the same as the rest of Europe. Same countries as tierCountries in src/lib/stripePrices.ts.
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
                                   'united states','united kingdom','germany','france','hungary','canada','australia','japan',
                                   'south korea','korea') then '$50'
    else null
  end
$function$;
