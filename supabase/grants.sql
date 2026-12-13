-- Права доступа для Supabase API (RLS при этом остаётся включённым).
grant usage on schema public to anon, authenticated;

grant select on public.listings to anon, authenticated;
grant insert, update, delete on public.listings to authenticated;

grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;

grant execute on function public.increment_listing_views(uuid) to anon, authenticated;
