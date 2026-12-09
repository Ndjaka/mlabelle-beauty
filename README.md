# Mlabelle Beauty

Application web de réservation pour une coiffeuse indépendante.

Le projet couvre deux usages :

- côté client : découvrir les prestations, choisir un créneau, envoyer une demande de réservation, annuler un rendez-vous et déposer un avis ;
- côté admin : piloter les prestations, les catégories, les horaires, les jours off, l’agenda, les réservations et les avis.

## Stack

- Next.js App Router
- React
- TypeScript strict
- Tailwind CSS
- Supabase Auth + PostgreSQL
- Resend pour les e-mails transactionnels
- Vercel pour l’hébergement
- Vitest pour les tests unitaires

## Fonctionnalités principales

### Front office

- Page d’accueil vitrine.
- Page dédiée aux prestations.
- Filtres par catégories de prestations.
- Affichage des prix fixes ou des intervalles de prix.
- Workflow de réservation en plusieurs étapes :
  - choix de la prestation ;
  - choix de la date et du créneau ;
  - saisie des coordonnées ;
  - confirmation de la demande.
- Masquage des créneaux déjà pris ou passés.
- Page d’annulation client via lien sécurisé.
- Page publique des avis validés.
- Formulaire public de dépôt d’avis via invitation.
- PWA client installable.
- Galerie publique des réalisations avec agrandissement des photos et lien de réservation.

### Back office

- Connexion admin via Supabase Auth.
- Dashboard privé.
- Agenda jour/semaine responsive.
- Gestion des réservations.
- Création de réservation par l’admin.
- Confirmation et annulation des réservations avec retours visuels.
- Gestion des prestations.
- Gestion des catégories.
- Portfolio : ajout de photos, brouillons, publication, masquage, classement et suppression.
- Gestion des horaires et jours off.
- Gestion des avis :
  - création d’invitations ;
  - validation des avis ;
  - publication uniquement des avis validés.
- PWA “Mlabelle Pro” installable.

### Notifications

- E-mail client à la réception d’une demande de réservation.
- E-mail de notification à la coiffeuse lors d’une nouvelle demande.
- E-mail de confirmation après validation.
- E-mail d’annulation.
- E-mail de demande d’avis.
- Rappels client à J-1 et 2h avant le rendez-vous.

## Prérequis

- Node.js 24 recommandé.
- npm.
- Un projet Supabase.
- Une clé Resend avec domaine vérifié.
- Un projet Vercel pour le déploiement.

## Installation locale

```bash
npm install
```

Créer ensuite un fichier `.env.local` à partir de `.env.example`.

```bash
cp .env.example .env.local
```

Puis lancer le serveur local :

```bash
npm run dev
```

L’application sera disponible sur :

```text
http://localhost:3000
```

## Variables d’environnement

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SITE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
HAIRDRESSER_NOTIFICATION_EMAIL=
CRON_SECRET=
```

Notes importantes :

- `SITE_URL` doit pointer vers le domaine public final, par exemple `https://mlabelle-beauty.fr`.
- `SITE_URL` est utilisé pour générer les liens dans les e-mails : confirmation, annulation, dashboard et avis.
- `HAIRDRESSER_NOTIFICATION_EMAIL` accepte plusieurs destinataires séparés par des virgules.
- `CRON_SECRET` doit être une valeur longue et aléatoire.
- Ne jamais commiter `.env.local`.

## Base de données

Les évolutions de schéma sont gérées par migrations Supabase dans :

```text
supabase/migrations/
```

Pour appliquer les migrations :

```bash
npx supabase db push
```

Les migrations couvrent notamment :

- le schéma initial ;
- les descriptions et images des prestations ;
- la protection contre les réservations qui se chevauchent ;
- les droits admin ;
- le tracking des rappels ;
- les catégories de prestations ;
- les prix maximums ;
- les avis et invitations d’avis ;
- le portfolio et son stockage privé.

### Portfolio

La galerie publique est accessible sur `/portfolio` ; sa gestion se trouve sur `/dashboard/portfolio`.
Appliquer `015_add_portfolio.sql` avant de déployer le code qui lit la galerie.
Chaque réalisation comporte une photo, un titre, une description facultative et une prestation facultative.
Les nouvelles réalisations sont en brouillon par défaut. Les images des prestations et celle de l’accueil restent gérées séparément.

Les photos JPG, PNG ou WebP (5 Mo maximum) sont envoyées directement vers le bucket privé `portfolio-images`.
Seuls les éléments publiés apparaissent sur la galerie publique ; les URLs d’image sont signées pour une heure.
Un lien déjà émis peut donc rester utilisable jusqu’à son expiration après un masquage.
La suppression d’une prestation conserve ses réalisations, mais retire leur association.

Les tests SQL de confidentialité, concurrence et classement sont dans `supabase/tests/portfolio.sql` et doivent être exécutés uniquement sur une base isolée après les migrations.

## Gestion du rôle admin Supabase

Le dashboard est réservé aux utilisateurs Supabase Auth dont le champ `app_metadata.role` vaut `admin`.

Pour donner le rôle admin à un compte, ouvrir le SQL Editor dans Supabase et exécuter :

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'::jsonb
where email = 'email-du-compte@example.com';

select email, raw_app_meta_data
from auth.users
where email = 'email-du-compte@example.com';
```

Pour retirer le rôle admin :

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data - 'role'
where email = 'email-du-compte@example.com';
```

Après un changement de rôle, l’utilisateur doit se déconnecter puis se reconnecter pour rafraîchir sa session.

## Cron de rappel client

Le job de rappel est exposé ici :

```text
GET /api/cron/client-reminders
```

L’appel doit contenir le header :

```text
Authorization: Bearer <CRON_SECRET>
```

Exemple :

```bash
curl -i \
  -H "Authorization: Bearer $CRON_SECRET" \
  https://mlabelle-beauty.fr/api/cron/client-reminders
```

Le cron envoie les rappels client :

- à J-1 ;
- 2h avant le rendez-vous.

## Scripts utiles

```bash
npm run dev
npm run lint -- --max-warnings=0
npx tsc --noEmit
npm test
npm run build
```

Avant de livrer une modification, vérifier au minimum :

```bash
npm run lint -- --max-warnings=0
npx tsc --noEmit
npm test
npm run build
```

## Organisation du code

```text
app/          Routes Next.js App Router
components/   Composants UI réutilisables
features/     Logique métier par domaine
hooks/        Hooks React
lib/          Clients Supabase, Resend et utilitaires d’infrastructure
public/       Assets publics, logo, icônes PWA et images
supabase/     Migrations Supabase
types/        Types partagés
```

Règles importantes :

- garder les routes `app/` fines ;
- placer les lectures Supabase dans `features/*/queries.ts` ;
- placer les écritures Supabase dans `features/*/mutations.ts` ;
- garder la logique métier dans `features/` ;
- éviter les composants trop longs ;
- ne pas utiliser `any` ;
- ne pas écrire de SQL dans le code applicatif.

## PWA

Deux expériences PWA existent :

- PWA client : manifest principal de l’application publique ;
- PWA dashboard : manifest dédié à l’espace admin.

Assets principaux :

```text
public/brand/
```

## E-mails

Les e-mails sont envoyés via Resend depuis :

```text
features/notifications/email.ts
```

L’expéditeur configuré côté code est :

```text
Mlabelle Beauty <contact@mlabelle-beauty.fr>
```

Le domaine Resend doit être vérifié pour permettre l’envoi à de vrais destinataires.

## Déploiement

Le projet est prévu pour Vercel.

À retenir :

- `main` correspond à la branche de production ;
- les autres branches peuvent servir de previews selon la configuration Vercel ;
- les variables d’environnement doivent être configurées côté Vercel pour les environnements concernés ;
- `SITE_URL` doit rester le domaine final pour éviter les liens e-mail vers une URL de preview.

## Qualité

Les tests unitaires couvrent principalement les fonctions métier critiques :

- disponibilité des créneaux ;
- formatage des prix ;
- statuts de réservation ;
- navigation agenda ;
- filtres et pagination ;
- PWA ;
- avis et invitations d’avis ;
- création de prestations avec image.

Le projet doit rester simple : une seule coiffeuse, pas de gestion multi-employés.
