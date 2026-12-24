-- Group price written on a seat made from a confirmed "suggest a time".
-- English and Arabic got their own prices on 24 Dec 2026 (Re): EGP in Egypt,
-- $50 for English in the global price group. Same numbers as packagePrice()
-- in src/lib/coursePackages.ts. Hungarian is unchanged.
create or replace function public.hu_group_price_label(_country text, _course text)
 returns text
 language sql
 immutable
 set search_path to 'public'
as $function$
  select case
    when coalesce(_course, 'hungarian') = 'hungarian' then public.hu_group_price_label(_country)
    when lower(trim(coalesce(_country, ''))) = 'egypt' then case _course when 'english' then '900 EGP' else '1,200 EGP' end
    when public.hu_group_price_label(_country) = '$32' then '$25'
    when _course = 'english' and public.hu_group_price_label(_country) = '$60' then '$50'
    else public.hu_group_price_label(_country)
  end
$function$;
