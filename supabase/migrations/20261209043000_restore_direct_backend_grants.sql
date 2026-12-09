-- Rétablit les privilèges SQL après la simplification de l’administration directe.
-- Le backend utilise la clé serveur, tandis que le frontend public utilise anon.

grant usage on schema public to anon, authenticated, service_role;
grant select on public.brands, public.services, public.financing_partners,
  public.vehicles, public.blog_posts, public.site_settings to anon, authenticated;
grant insert, update, delete on public.brands, public.services, public.financing_partners,
  public.vehicles, public.blog_posts, public.site_settings to authenticated, service_role;
grant select, update, delete on public.leads to authenticated, service_role;
grant insert (submission_id, type, name, email, phone, vehicle_slug, message, details)
  on public.leads to anon, authenticated;
grant all privileges on public.leads to service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;

-- Les politiques publiques sont recréées explicitement pour les bases où le reset
-- a supprimé ou laissé incomplets les objets hérités.
drop policy if exists brands_public_read on public.brands;
create policy brands_public_read on public.brands
  for select to anon, authenticated using (active);

drop policy if exists brands_admin_all on public.brands;
create policy brands_admin_all on public.brands
  for all to authenticated using (true) with check (true);

drop policy if exists services_public_read on public.services;
create policy services_public_read on public.services
  for select to anon, authenticated using (active and published);

drop policy if exists services_admin_all on public.services;
create policy services_admin_all on public.services
  for all to authenticated using (true) with check (true);

drop policy if exists financing_partners_public_read on public.financing_partners;
create policy financing_partners_public_read on public.financing_partners
  for select to anon, authenticated using (is_confirmed and published);

drop policy if exists financing_partners_admin_all on public.financing_partners;
create policy financing_partners_admin_all on public.financing_partners
  for all to authenticated using (true) with check (true);

drop policy if exists vehicles_public_read on public.vehicles;
create policy vehicles_public_read on public.vehicles
  for select to anon, authenticated using (published and availability = 'available');

drop policy if exists vehicles_admin_all on public.vehicles;
create policy vehicles_admin_all on public.vehicles
  for all to authenticated using (true) with check (true);

drop policy if exists blog_posts_public_read on public.blog_posts;
create policy blog_posts_public_read on public.blog_posts
  for select to anon, authenticated using (status = 'published');

drop policy if exists blog_posts_admin_all on public.blog_posts;
create policy blog_posts_admin_all on public.blog_posts
  for all to authenticated using (true) with check (true);

drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings
  for select to anon, authenticated using (is_public);

drop policy if exists site_settings_admin_all on public.site_settings;
create policy site_settings_admin_all on public.site_settings
  for all to authenticated using (true) with check (true);

drop policy if exists leads_public_insert on public.leads;
create policy leads_public_insert on public.leads
  for insert to anon, authenticated with check (
    type in ('contact', 'appointment', 'financing')
    and status = 'new'
    and cardinality(photo_paths) = 0
    and char_length(name) between 2 and 160
    and char_length(phone) between 7 and 50
    and char_length(message) <= 4000
    and details ->> 'consent' = 'true'
  );

drop policy if exists leads_admin_all on public.leads;
create policy leads_admin_all on public.leads
  for all to authenticated using (true) with check (true);

alter table public.brands enable row level security;
alter table public.services enable row level security;
alter table public.financing_partners enable row level security;
alter table public.vehicles enable row level security;
alter table public.blog_posts enable row level security;
alter table public.leads enable row level security;
alter table public.site_settings enable row level security;
