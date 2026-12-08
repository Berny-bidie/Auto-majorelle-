# Configuration Supabase — Auto Majorelle Production

## Projet et variables

Le projet de production est `Auto Majorelle Production` (`bnpvekfeaynurftkqsck`, région West EU / Paris), à l’adresse `https://bnpvekfeaynurftkqsck.supabase.co`. L’URL et la clé publishable publique sont enregistrées dans `shared/supabaseProject.ts`; elles peuvent être surchargées par `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY`.

La clé publishable est destinée au navigateur et n’est pas un secret. Elle n’autorise aucune opération administrative à elle seule : l’accès aux tables et fichiers est limité par RLS, et les mutations admin nécessitent un JWT Supabase Auth dont l’utilisateur figure dans `public.admin_users`. Ne jamais placer `SUPABASE_SERVICE_ROLE_KEY` dans une variable `VITE_*`, le client ou le dépôt. L’Edge Function de reprise utilise son secret serveur géré par Supabase.

## Connexion administrateur

L’écran `/admin` et toutes les sections `/admin/...` affichent le nom d’utilisateur `automajorelle`; le hook d’authentification le traduit en interne vers l’adresse Auth `bidieberny1@gmail.com`. Le mot de passe n’est jamais inscrit dans le code. Le compte doit exister dans Supabase Authentication et son UUID doit être autorisé dans `public.admin_users` avec le rôle `admin`.

Configurer Supabase Authentication → URL Configuration : Site URL `https://automajorel.vercel.app`; Redirect URLs autorisées : `https://automajorel.vercel.app/admin` et `https://automajorel.vercel.app/admin/vehicules`. Une demande de réinitialisation depuis l’un de ces chemins conserve ce chemin pour le retour.

Après création de l’utilisateur, exécuter une fois dans SQL Editor (ou dans une migration d’initialisation sécurisée) :

```sql
insert into public.admin_users (user_id, email, role)
select id, email, 'admin'
from auth.users
where lower(email) = lower('bidieberny1@gmail.com')
on conflict (user_id) do update
set email = excluded.email, role = excluded.role;
```

Vérifier l’UUID et le rôle :

```sql
select user_id, email, role, created_at
from public.admin_users
order by created_at desc
limit 20;
```

## Schéma, sécurité et médias

Appliquer les fichiers SQL de `supabase/migrations/` dans l’ordre lexical, une seule fois, en vérifiant les résultats de chaque exécution. Le schéma crée `vehicles`, `brands`, `services`, `financing_partners`, `leads`, `blog_posts`, `site_settings` et `admin_users`, les politiques RLS, les buckets Storage et les données de référence non sensibles. Aucune annonce de véhicule fictive n’est ajoutée. La migration `20261208000000_vehicle_images_max_six.sql` ajoute la contrainte SQL de six images par véhicule.

Storage contient `public-media` (médias publics du site; écriture réservée aux admins) et `trade-in-photos` (photos de reprise privées; accès administrateur signé et temporaire). Les images de véhicules acceptent JPEG, PNG ou WebP et sont limitées à 5 Mo par fichier. La limite de six images est contrôlée par le formulaire, l’API tRPC et Postgres.

Déployer ensuite l’Edge Function `submit-trade-in`; son secret `ALLOWED_ORIGINS` doit autoriser `https://automajorel.vercel.app` ainsi que les origines locales/prévisualisation requises. Ne pas exposer la clé secrète Supabase dans le navigateur ou le dépôt.

## Contrôles de validation

Lancer `pnpm check`, `pnpm test` et `pnpm build`. Après application des migrations, vérifier `/api/health`, les données publiques et la connexion à `/admin` puis `/admin/vehicules`; tester la création d’un brouillon, le téléversement de six images, et le rejet d’une septième. L’accès aux mutations doit être refusé aux sessions qui ne figurent pas dans `admin_users`.
