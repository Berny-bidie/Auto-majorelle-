# Configuration Supabase — Auto Majorelle Production

## Projet et variables

Le projet de production est `Auto Majorelle Production` (`bnpvekfeaynurftkqsck`, région West EU / Paris), à l’adresse `https://bnpvekfeaynurftkqsck.supabase.co`. L’URL et la clé publishable publique sont enregistrées dans `shared/supabaseProject.ts`; elles peuvent être surchargées par `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY`.

La clé publishable est destinée au navigateur et n’est pas un secret. Elle n’autorise aucune opération administrative à elle seule : les mutations admin passent par le backend Node/tRPC et sa session HTTP sécurisée. Le serveur accepte `SUPABASE_SECRET_KEY` (clé secrète Supabase recommandée) ou `SUPABASE_SERVICE_ROLE_KEY` (JWT de compatibilité). Ces variables doivent rester sensibles et côté serveur. Ne jamais placer l’une d’elles dans une variable `VITE_*`, le client ou le dépôt. L’Edge Function de reprise utilise son secret serveur géré par Supabase.

## Connexion administrateur

L’écran `/admin` et toutes les sections `/admin/...` acceptent uniquement l’identifiant `automajorelle`, validé aussi par le backend. L’authentification ne dépend pas d’un e-mail ni d’un utilisateur Supabase Auth. Configurer `ADMIN_PASSWORD` comme variable d’environnement sensible dans Vercel (Production, Preview et Development si nécessaire); ne jamais mettre le vrai mot de passe ou `ADMIN_SESSION_SECRET` dans le dépôt. Si `ADMIN_PASSWORD` est absent, la connexion échoue fermée. La session est conservée dans un cookie `HttpOnly`, `SameSite=Lax` et `Secure` en production.

Supabase Authentication → URL Configuration n’intervient pas dans la connexion de l’administration directe côté backend.

## Schéma, sécurité et médias

Le schéma actif comprend `vehicles`, `brands`, `services`, `financing_partners`, `leads`, `blog_posts`, `site_settings`, les politiques RLS, les buckets Storage et les données de référence non sensibles. Aucune annonce de véhicule fictive n’est ajoutée. La migration `20261208000000_vehicle_images_max_six.sql` ajoute la contrainte SQL de six images par véhicule. Ne pas exécuter automatiquement une migration de réinitialisation (par exemple `20261208010900_simplify_direct_admin_reset.sql`) sur une base contenant des données : examiner d’abord ses opérations destructrices et confirmer l’état du schéma.

Storage contient `public-media` (médias publics du site; écriture réservée aux admins) et `trade-in-photos` (photos de reprise privées; accès administrateur signé et temporaire). Les images de véhicules acceptent JPEG, PNG ou WebP et sont limitées à 5 Mo par fichier. La limite de six images est contrôlée par le formulaire, l’API tRPC et Postgres.

Déployer ensuite l’Edge Function `submit-trade-in`; son secret `ALLOWED_ORIGINS` doit autoriser `https://automajorel.vercel.app` ainsi que les origines locales/prévisualisation requises. Ne pas exposer la clé secrète Supabase dans le navigateur ou le dépôt.

## Contrôles de validation

Lancer `pnpm check`, `pnpm test` et `pnpm build`. Après application des migrations, vérifier `/api/health`, les données publiques et la connexion à `/admin` puis `/admin/vehicules`; tester la création d’un brouillon, le téléversement de six images et le rejet d’une septième. Les mutations doivent exiger une session admin serveur valide.
