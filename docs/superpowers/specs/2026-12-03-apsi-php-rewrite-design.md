# Design : Réécriture complète du site APSI-CG en PHP

Date : 2026-12-03
Statut : en attente d'approbation

## Intent et pourquoi

L'utilisateur veut que **tout le projet APSI-CG soit écrit en PHP**. Aucune autre contrainte exprimée : ni performance, ni hébergement distant, ni framework imposé. Le site actuel est une SPA React + API Node (Hono) sur Cloudflare Worker avec base D1/SQLite ; il doit devenir une application PHP classique servie par XAMPP en local, cohérente avec les autres projets de l'utilisateur (aconoq, ODT Congo, GMBar, pragma-logistics).

Pourquoi : l'utilisateur préfère travailler dans un seul langage qu'il maîtrise et qui correspond à son environnement (XAMPP, MySQL, PHP sans framework).

## Goals

- Tout le code source du projet est en PHP : pages publiques, back-office, logique serveur.
- Base de données MySQL (XAMPP), en remplacement de D1/SQLite.
- Sessions PHP natives (cookies de session) en remplacement du schéma access/refresh token JWT.
- Même contenu, mêmes contenus éditables, même design visuel qu'aujourd'hui.
- Même couverture fonctionnelle : 19 pages publiques + back-office complet.
- Fonctionne en local sur `http://localhost/apsi-site/` via Apache/XAMPP, sans build ni étape Node.

## Non-goals / anti-goals

- Pas de framework PHP (Laravel, Symfony, Slim…) — PHP procédural/classique maison, comme aconoq et ODT Congo.
- Pas d'API REST intermédiaire : les pages PHP lisent MySQL au rendu ; le JS côté client se limite à l'interactivité (carousel, menu mobile, FAQ…).
- Pas de compatibilité avec le Worker Cloudflare ni le déploiement Pages — le backend Node/D1 est abandonné.
- Pas de refonte du design ni du contenu : on transcrit l'existant.
- Pas de React conservé (ni d'hybride PHP + SPA).
- Pas de tests unitaires formels imposés (vérification manuelle des pages, comme les autres projets).

## Contraintes

- Environnement : XAMPP local, Apache + PHP 8.x + MySQL (port 3306, root sans mot de passe, cf. mémoire machine).
- Le projet vit dans `D:\Myserver\htdocs\apsi-site`, servi à `http://localhost/apsi-site/` (base URL `/apsi-site/`).
- Base MySQL `apsi_cg` déjà créée et importée (21 tables / 579 lignes, copie fidèle de D1 — voir `tmp/apsi_mysql_import.sql`).
- Conserver les images et assets existants (`public/` : heroes, équipe, partenaires, home1/home2).
- Le code React actuel est sauvegardé, pas détruit (voir « Migration du code existant »).
- L'utilisateur parle français : interfaces et messages en français.

## Approches considérées

1. **PHP classique sans framework (CHOISIE)** — `index.php` + routeur simple ou fichiers pages, `includes/` (bootstrap, auth, header/footer), `admin/`, MySQL, sessions PHP.
   - Avantage : mode connu de l'utilisateur, zéro dépendance, aligné sur ses autres projets, direct sur XAMPP.
   - Inconvénient : réécriture intégrale des ~45 écrans.
2. **PHP avec mini-router maison (style lcgapp3)** — routeur + vues séparées, URLs structurées.
   - Écarté : plus de câblage initial sans besoin exprimé ; l'approche 1 suffit pour un site vitrine + admin.
3. **Laravel** — cadre complet.
   - Écarté : rien de ce que l'utilisateur utilise ailleurs, lourd pour le besoin.

L'utilisateur a validé l'approche 1.

## Décisions arrêtées

- **Dossier** : réécriture dans le même dossier `apsi-site`. Le code React/Node existant part en sauvegarde (voir ci-dessous), il n'est pas supprimé.
- **Base** : MySQL local `apsi_cg` (déjà importée). Le schéma D1/SQLite fait foi pour la sémantique ; l'import MySQL existant fait foi pour les données.
- **Auth** : sessions PHP (`$_SESSION`) sur `users` (email, password_hash bcrypt/password_hash, role, active). Refresh tokens JWT abandonnés ; table `refresh_tokens` inutile (non migrée ou laissée vide). Réinitialisation de mot de passe via table `password_reset_tokens` (jeton horodaté envoyé par e-mail si SMTP dispo, sinon affichage du lien en local).
- **Back-office** : mêmes écrans que l'admin React, en PHP, protégés par la session admin.
- **Contenu éditable** : la table `content_sections` (JSON par section) est conservée telle quelle — l'admin Contenu continue d'éditer des sections JSON, le rendu public les décode.
- **TOUT lit la base (choix utilisateur, 2026-12-03)** : les sections `TEAM`, `EXTRA_TEAM`, `BRANDS` et `IMAGES`, aujourd'hui figées en dur dans `content.js` et ignorées par l'admin (`LOCAL_ONLY_KEYS`), doivent se lire depuis `content_sections` et être éditables depuis l'admin, comme les autres sections. Conséquences :
  - migration de données : les valeurs actuelles de `content.js` (15 logos partenaires, photos d'équipe, images About home1/home2…) sont injectées dans `content_sections` pour ne rien perdre ;
  - le back-office Contenu doit bien appliquer ces 4 sections (l'ignore `LOCAL_ONLY_KEYS` n'est pas reproduit) ;
  - route PHP équivalente à `/api/content/images/{id}` si des images de la base sont référencées par id (les 6 images DB actuelles pointent vers `/api/content/images/1`… — à servir en PHP ou à re-normaliser en chemins d'assets au moment de la migration).
- **Source de vérité du contenu (mon appel)** : le **working tree local actuel**, y compris les modifications non commitées du jour (page RGPD +597 lignes, logos ministères `min_commerce/min_justice/min_pme`, photos `home1/home2`, `LOCAL_ONLY_KEYS` contenant `IMAGES`) — pas le site déployé en ligne. La sauvegarde React capture aussi cet état.
- **Design** : transcrit à l'identique depuis les composants React (palette, typo Inter, structure header/hero/sections/footer, composants : Carousel, Counter, FaqList, Newsletter, PageHero, Reveal, SectionHead, CtaSection, CookieConsent).
- **URLs publiques** : mêmes slugs qu'aujourd'hui (`/`, `/a-propos`, `/blog`, `/blog/{slug}`, `/formations/{slug}`, etc.) via un routeur `.htaccess` → `index.php`.
- **Assets** : le contenu de `public/` devient le dossier public servi (images à la racine ou `assets/`), chemins adaptés à la base `/apsi-site/`.

## Périmètre fonctionnel

### Pages publiques (19)
| URL | Source React |
|---|---|
| `/` | Home.jsx |
| `/a-propos` | About.jsx |
| `/commissions` | Commissions.jsx |
| `/formations` | Formations.jsx |
| `/formations/{slug}` | TrainingDetail.jsx |
| `/evenements` | Evenements.jsx |
| `/services` | Services.jsx |
| `/projets` | Projects.jsx |
| `/equipe` | Team.jsx |
| `/tarifs` | Pricing.jsx |
| `/faq` | FAQ.jsx |
| `/blog` | Blog.jsx |
| `/blog/{slug}` | BlogPost.jsx |
| `/contact` | Contact.jsx |
| `/politique-confidentialite` | PolitiqueConfidentialite.jsx |
| `/cookies` | Cookies.jsx |
| `/mentions-legales` | MentionsLegales.jsx |
| `/telechargements` | Telechargements.jsx |
| `/actualites` | Actualites.jsx |

### Back-office
- Auth : Login, ForgotPassword, ResetPassword
- Layout + navigation (menu admin)
- Écrans : Aperçu (Dashboard), Contenu du site (Contenu + SectionEditor), Articles (Blog + BlogEditor), Catégories, Événements (Events + EventEditor), Téléchargements (Downloads + DownloadEditor), Newsletter, Formations, Membres, Cotisations, Archivage, Collaboratif, Facturation, Profil

### Routes API (14 domaines Hono) → équivalents PHP
Les endpoints deviennent des actions PHP (form POST ou petits JSON si le front en a besoin) :
auth, content, images, members, cotisations, documents, projects, invoices, trainings, contact, newsletter, consents, downloads — plus `/api/health` (inutile en PHP, abandonné).

### Tables MySQL (21, schéma existant conservé)
`users`, `content_sections`, `blog_posts`, `members`, `cotisations`, `documents`, `projects`, `tasks`, `messages`, `invoices`, `trainings`, `training_registrations`, `consents`, `contact_messages`, `newsletter_subscribers`, `content_images`, `password_reset_tokens`, `download_files`, `downloads`, `events` — et `refresh_tokens` abandonnée.

## Structure cible du code (proposition, libre pour le builder)

```
apsi-site/
  index.php              # front controller (routage public + admin)
  .htaccess              # réécriture → index.php
  config/                # connexion DB, constantes
  includes/              # bootstrap, auth, functions, header, footer, csrf
  pages/                 # vues publiques (home.php, blog.php, …)
  admin/                 # vues + actions back-office
  assets/                # css, js, images (ex-public/)
  migrations/            # conservés (référence)
  tmp/, docs/            # conservés
```

## Migration du code existant

1. Sauvegarde du code React/Node : dossier `src-react-backup/` (ou branche git dédiée) + `server/` conservé tel quel ; le dépôt git actuel sert d'historique.
2. `package.json`, `vite.config.js`, `wrangler.toml`, `dist/` : déplacés ou supprimés du chemin actif (sauvegardés).
3. `public/` → devient la source des assets PHP.
4. Aucune donnée perdue : MySQL `apsi_cg` déjà importée est la base de travail.

## Vérification

- Chaque page publique rendue et comparable à l'actuelle (contenu, images, liens).
- Login admin fonctionnel, CRUD écrans admin (blog, événements, téléchargements, contenu, membres…).
- Formulaires contact/newsletter/consentements insèrent en MySQL.
- Aucune dépendance Node requise pour faire tourner le site.

## Ce qui reste au builder

- Gabarit exact des fichiers, fonctions helpers, gestion CSRF, patterns de pagination.
- Ordre de construction des pages et de l'admin.
- Détails du routeur `.htaccess` et de la réécriture.
- Choix précis entre fichiers-pages vs mini-routeur dans l'esprit de l'approche 1.
- Stratégie d'e-mail (SMTP réel ou lien affiché en local).
