CREATE OR REPLACE FUNCTION public.hu_group_price_label(_country text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  select case
    when lower(trim(coalesce(_country, ''))) = 'egypt' then '1,750 EGP'
    when lower(trim(_country)) in ('morocco','tunisia','algeria','libya','jordan','lebanon','iraq','syria','sudan','yemen',
                                   'indonesia','vietnam','philippines','india','pakistan') then '$32'
    when lower(trim(_country)) in ('malaysia','china','thailand','brazil','mexico','colombia','argentina','turkey','türkiye') then '$40'
    when lower(trim(_country)) in ('uae','united arab emirates','saudi arabia','qatar','bahrain','oman','kuwait',
                                   'united states','united kingdom','germany','france','hungary','canada','australia','japan',
                                   'south korea','korea','other') then '$50'
    else null
  end
$function$;
