# Accès backend — Auto Majorelle

## Projet et administration

- **Site de production :** https://automajorel.vercel.app
- **Administration :** https://automajorel.vercel.app/admin
- **Gestion des véhicules :** https://automajorel.vercel.app/admin/vehicules
- **Projet Supabase actif :** Auto Majorelle Production (`bnpvekfeaynurftkqsck`), https://supabase.com/dashboard/project/bnpvekfeaynurftkqsck
- **Connexion :** identifiant `automajorelle` et mot de passe configuré côté serveur dans Vercel. La connexion n’utilise pas d’adresse e-mail Supabase Auth.

## Configuration sécurisée

Dans Vercel, définir `ADMIN_PASSWORD` comme variable **Sensitive** pour les environnements nécessaires (Production, Preview, Development). Ne jamais écrire sa valeur dans les fichiers du dépôt, les journaux ou le bundle frontend. Si cette variable est absente, le serveur refuse la connexion. `ADMIN_SESSION_SECRET` peut être défini avec une valeur aléatoire longue; lorsqu’il est absent, le serveur dérive la clé de signature du mot de passe administrateur.

Les identifiants de connexion directs sont indépendants de Supabase Auth. Les rôles et mutations sont contrôlés côté backend au moyen d’un cookie de session `HttpOnly`, `SameSite=Lax` et `Secure` en production. Aucun compte Auth par e-mail ni insertion manuelle dans `public.admin_users` n’est requis pour cette architecture.

## Sécurité et données

La clé publishable Supabase est publique et doit rester protégée par les politiques RLS. Ne jamais placer une clé `service_role` dans le navigateur, dans une variable `VITE_*`, dans GitHub ou dans ce guide. Les secrets d’Edge Functions (dont `ALLOWED_ORIGINS`) sont configurés dans Supabase, pas dans les fichiers publics du dépôt.

Les annonces sont administrables sous **Véhicules**; chaque publication peut contenir jusqu’à six images. Avant d’appliquer une migration destructive, en particulier toute migration de réinitialisation ou de troncature, vérifier son SQL et l’état de la base, puis obtenir une autorisation explicite.
