-- Réinitialisation contrôlée Auto Majorelle.
-- L’authentification admin est désormais uniquement gérée par le backend.
-- Cette migration supprime les anciennes données métier et les fichiers Storage.

-- Retirer les politiques/fonctions qui dépendent de Supabase Auth.
drop policy if exists admin_users_read_self on public.admin_users;
drop function if exists public.is_auto_majorel_admin();

-- Supprimer définitivement l’ancien annuaire admin lié à auth.users.
drop table if exists public.admin_users cascade;

-- Supprimer les données existantes avant de recréer un jeu initial maîtrisé.
truncate table public.leads, public.vehicles, public.blog_posts, public.services,
  public.financing_partners, public.brands, public.site_settings restart identity cascade;

-- Supprimer tous les objets et buckets hérités, puis recréer uniquement les espaces
-- utilisés par le backend direct : images publiques et photos de demandes.
drop policy if exists public_media_admin_select on storage.objects;
drop policy if exists public_media_admin_insert on storage.objects;
drop policy if exists public_media_admin_update on storage.objects;
drop policy if exists public_media_admin_delete on storage.objects;
drop policy if exists trade_in_admin_select on storage.objects;
drop policy if exists trade_in_admin_delete on storage.objects;
drop policy if exists public_media_public_read on storage.objects;

delete from storage.objects where bucket_id in ('public-media', 'trade-in-photos');
delete from storage.buckets where id in ('public-media', 'trade-in-photos');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-media', 'public-media', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('trade-in-photos', 'trade-in-photos', false, 5242880, array['image/jpeg','image/png','image/webp']);

create policy public_media_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'public-media');

-- Les écritures backend utilisent la service role et ne dépendent plus de Supabase Auth.

-- Paramètres publics de départ. Les véhicules et contenus restent vides jusqu’à
-- leur création depuis l’administration.
insert into public.site_settings (key, value, is_public) values
  ('businessName', 'Auto Majorelle', true),
  ('phone', '+212 678 880 268', true),
  ('phoneRaw', '+212678880268', true),
  ('secondaryPhone', '+212 660 889 030', true),
  ('secondaryPhoneRaw', '+212660889030', true),
  ('whatsapp', '212678880268', true),
  ('email', 'contact.automajorelle@gmail.com', true),
  ('address', 'Quartier industriel Sidi Ghanem 127, Marrakech 40000, Marrakech-Safi, Maroc', true),
  ('hours', 'Lundi–samedi : 09:00–19:00 · Dimanche : sur rendez-vous', true),
  ('instagramUrl', 'https://www.instagram.com/auto_majorelle', true),
  ('facebookUrl', 'https://www.facebook.com/automajorelle', true),
  ('tiktokUrl', 'https://www.tiktok.com/@auto_majorelle', true),
  ('financingAnnualRate', '', false),
  ('financingRateConfirmed', 'false', false),
  ('financingRateSource', '', false),
  ('internalAddressNote', 'Adresse publique communiquée par l’entreprise : utilisez la même adresse sur les pages et les liens d’itinéraire.', false);

insert into public.brands (slug, name, logo_url, official_url, official_region, display_order, active) values
  ('dacia','Dacia','/assets/brands/dacia.svg','https://www.dacia.ma/','Maroc',1,true),
  ('toyota','Toyota','/assets/brands/toyota.svg','https://www.toyota.co.ma/','Maroc',2,true),
  ('volkswagen','Volkswagen','/assets/brands/volkswagen.svg','https://www.volkswagen.ma/fr.html','Maroc',3,true),
  ('range-rover','Range Rover','/assets/brands/landrover.svg','https://www.rangerover.com/en-ma/','Maroc',4,true),
  ('audi','Audi','/assets/brands/audi.svg','https://www.audi.ma/','Maroc',5,true),
  ('mercedes-benz','Mercedes-Benz','/assets/brands/mercedes-benz.svg','https://www.mercedes-benz.ma/','Maroc',6,true),
  ('mini','MINI','/assets/brands/mini.svg','https://www.mini.com/en_MS/home.html','International',7,true),
  ('porsche','Porsche','/assets/brands/porsche.svg','https://www.porsche.com/middle-east/fr/_morocco_/','Maroc',8,true),
  ('seat','SEAT','/assets/brands/seat.svg','https://www.seat.ma/home','Maroc',9,true),
  ('kia','Kia','/assets/brands/kia.svg','https://kia.ma/','Maroc',10,true);
