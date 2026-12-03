# APSI-CG Réécriture PHP — Plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Réécrire tout le site APSI-CG (public + admin) en PHP classique + MySQL, avec le même design et le même contenu, servi par XAMPP sur `http://localhost/apsi-site/`.

**Architecture:** Front controller `index.php` + `.htaccess` (URLs identiques à l'SPA). Pages publiques dans `pages/`, back-office dans `admin/`, logique commune dans `includes/`. Contenu éditable dans `content_sections` (JSON), lu via `get_section()` avec repli sur des défauts PHP. Sessions PHP + `password_hash`/`password_verify` pour l'admin. Aucune dépendance Node pour faire tourner le site.

**Tech Stack:** PHP 8 (D:\Myserver\php\php.exe), MySQL XAMPP (D:\Myserver\mysql\bin\mysql.exe, base `apsi_cg`, root sans mdp), Apache/XAMPP, CSS vanilla (`assets/css/site.css` = ex-`global.css`), JS vanilla pour l'interactivité.

**Spec:** `docs/superpowers/specs/2026-12-03-apsi-php-rewrite-design.md` (le plan argue du spec ; les deux voyagent ensemble).

## Global Constraints

- Base URL auto-détectée (`/apsi-site` en local) : **tous** les liens/images passent par `url($path)` ; les chemins stockés en base sont sans préfixe (`/hero-1.jpg`, `/team/x.jpg`).
- PHP sans framework, sans ORM, sans Composer — PDO + procédural, comme aconoq/ODT Congo.
- Messages et interfaces en français.
- `php -l` vert sur chaque fichier PHP avant chaque commit.
- Aucune dépendance Node requise après la fin (les scripts Node ne sont que des outils de migration one-shot dans `tmp/`).
- Le code React part en `_react_backup/` (après commit de l'état actuel) — jamais supprimé brutalement, jamais réécrit.
- Admin : toutes les routes `admin/*` (sauf login/forgot/reset) exigent une session admin valide ; tout POST exige un jeton CSRF.
- Images : fichiers de `public/` restent servis tels quels (référence : `/hero-1.jpg` → `url()` préfixe).

## Review Focus

1. **Préfixe BASE_URL oublié** — un lien `/blog` ou `src="/team/x.jpg"` sans `url()` casse dès qu'on n'est pas à la racine ; c'est le bug déjà vu sur l'SPA. Test : chaque page publiée vérifiée contenant `href="/blog"` → attendu `href="/apsi-site/blog"`, et aucune requête 404 sur images dans le smoke test des pages.
2. **Sections DB périmées** — la base contient encore `team` (photos URL externes type lhorizonafricain.com) et `brands` (6 logos, chemins obsolètes) ; si la migration ne les écrase pas, le site affiche l'ancien contenu. Test : après T2, `SELECT data FROM content_sections WHERE name='team'` contient `Murphy` **avec** `img` local `/team/...`, et `brands` contient ≥ 15 entrées dont `min_pme`.
3. **Icônes inconnues** — les JSON de sections portent des noms d'icônes lucide (`ShieldCheck`, `Siren`…) ; un `icon()` sans repli vide les cartes. Test : `icon('ShieldCheck')` et `icon('Inconnue')` renvoient du SVG non vide (repli flèche) ; page services rend 6 icônes.
4. **CSRF absent sur un formulaire admin** — un POST admin sans jeton = faille. Test : chaque formulaire admin a `csrf_field()` ; POST sans jeton → 403, avec jeton → traité.
5. **Auth manquante sur un écran admin** — un écran oublié derrière `require_admin()` expose les données. Test : sans session, chaque URL `admin/*` (hors login/forgot/reset) redirige vers `/admin/login` (smoke listé dans T13).

---

### Task 1: Checkpoint git + isolation du code React

**Files:**
- Modify: dépôt git entier (commit)
- Move: `src/`, `server/`, `index.html`, `package.json`, `package-lock.json`, `vite.config.js`, `wrangler.toml`, `dist/`, `.wrangler/`, `demarrer.bat`, `vite*.log` → `_react_backup/`
- Keep: `public/`, `migrations/`, `docs/`, `tmp/`, `.env.production`, `schema.sql`, `.gitignore`

**Interfaces:**
- Produces: `_react_backup/src/data/content.js` (source de la migration T2), arbre racine sans conflit `index.html`/`index.php`.

- [ ] **Step 1: Commit de l'état React complet (y compris diffs non commités)**

```bash
git add -A
git status --short   # vérifier que rien de sensible : pas de .env.secret ; tmp/*.sql autorisé ou gitignorer
git commit -m "feat: etat final react avant reecriture php"
```

- [ ] **Step 2: Déplacer le code React dans `_react_backup/`**

Créer `_react_backup/` et y déplacer : `src`, `server`, `index.html`, `package.json`, `package-lock.json`, `vite.config.js`, `wrangler.toml`, `dist`, `.wrangler`, `demarrer.bat`, `vite_live.log`, `vite.log`, `vite.err.log`. Ne pas bouger `public/`, `migrations/`, `docs/`, `tmp/`, `.env.production`, `schema.sql`.

- [ ] **Step 3: Vérifier qu'Apache ne sert plus l'index React**

Run: `Invoke-WebRequest http://localhost/apsi-site/ -UseBasicParsing`
Expected: 404 ou ancienne page — plus l'SPA (plus de `<div id="root">`). `php -l` non applicable ; `git status` montre les renames.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: isoler le code react dans _react_backup"
```

---

### Task 2: Migration du contenu `content.js` → tables MySQL

**Files:**
- Create: `tmp/extract-sections.mjs` (one-shot, gitignoré ou supprimé après usage)
- Modify: base `apsi_cg.content_sections` (UPSERT)
- Consume: `_react_backup/src/data/content.js`

**Interfaces:**
- Produces: sections `team`, `extra_team`, `brands`, `images` en base = valeurs de `content.js` ; sections `hero`, `downloads` créées si absentes ; chemins normalisés **sans** préfixe base (`/team/londe.jpg`, pas `/apsi-site/team/londe.jpg`).

- [ ] **Step 1: Écrire l'extracteur Node one-shot `tmp/extract-sections.mjs`**

Comportement : lit `_react_backup/src/data/content.js` en texte, remplace `${import.meta.env.BASE_URL}` par `""` (les valeurs deviennent `/hero-1.jpg`…), transforme `export const` → `const`, écrit `tmp/sections.json` avec les clés `team`, `extra_team`, `brands`, `images`, `hero`, `downloads`, `hero_slides`, `blog_categories` (tout ce qui existe dans le fichier).

- [ ] **Step 2: Lancer l'extraction**

Run: `node tmp/extract-sections.mjs`
Expected: `tmp/sections.json` existe, `brands` ≥ 15 entrées, `team[0].img` commence par `/` ou `http`, aucune occurrence `import.meta` dans le fichier.

- [ ] **Step 3: UPSERT en base (script PHP one-shot `tmp/seed-sections.php`)**

Pour chaque clé de `sections.json` : `INSERT INTO content_sections (name, data, updated_at) VALUES (?, ?, NOW()) ON DUPLICATE KEY UPDATE data = VALUES(data), updated_at = NOW()` — **écrase** les lignes `team`/`brands`/`images`/`extra_team` périmées. Ordre de vérification avant : compter `brands` dans le JSON.

Run: `D:\Myserver\php\php.exe tmp/seed-sections.php`
Expected: 8 sections écrites, 0 erreur PDO.

- [ ] **Step 4: Vérifications SQL**

Run:
```bash
D:\Myserver\mysql\bin\mysql.exe -u root -N -e "SELECT name, LENGTH(data) FROM apsi_cg.content_sections WHERE name IN ('team','extra_team','brands','images','hero','downloads');"
D:\Myserver\mysql\bin\mysql.exe -u root -N -e "SELECT data LIKE '%lhorizonafricain%' FROM apsi_cg.content_sections WHERE name='team';"
```
Expected: 6 lignes ; second résultat `0` (plus d'URL externe obsolète) ; `brands` contient `min_pme`.

- [ ] **Step 5: Commit**

```bash
git add migrations/ tmp/seed-sections.php   # l'extracteur mjs reste dans tmp/ gitignoré
git commit -m "feat: migration contenu content.js vers content_sections"
```

---

### Task 3: Squelette — config, routeur, layout public, assets

**Files:**
- Create: `index.php`, `.htaccess`, `config/config.php`, `includes/bootstrap.php`, `includes/db.php`, `includes/helpers.php`, `includes/header.php`, `includes/footer.php`, `assets/js/main.js`
- Copy: `_react_backup/src/styles/global.css` → `assets/css/site.css`
- Copy: images de `public/` restent en place (servies telles quelles)

**Interfaces:**
- Produces:
  - `db(): PDO` (singleton, MySQL `apsi_cg`)
  - `e(?string $s): string` (htmlspecialchars)
  - `url(string $path): string` (préfixe BASE_URL, `$path` commence par `/`)
  - `get_section(string $name, $default = null)` (JSON décodé depuis `content_sections`, repli `$default`)
  - `redirect(string $path): never`
  - `csrf_token(): string`, `csrf_field(): string`, `csrf_check(): void` (403 si invalide)
  - `BASE_URL` (auto : `dirname($_SERVER['SCRIPT_NAME'])`, `/apsi-site` en local)
  - Routeur : `''`→`pages/home.php`, `blog`→`pages/blog.php`, `admin/*`→`admin/*` (T8+), 404 sinon — table de routes déclarative dans `index.php`

- [ ] **Step 1: Écrire `config/config.php` + `includes/db.php` + `includes/helpers.php`**

Constantes : `DB_HOST=127.0.0.1`, `DB_NAME=apsi_cg`, `DB_USER=root`, `DB_PASS=''`. `csrf_check()` : compare `$_POST['_csrf']` à `$_SESSION['_csrf']` via `hash_equals`, `session_start()` dans bootstrap.

- [ ] **Step 2: Écrire `includes/bootstrap.php`, `index.php`, `.htaccess`**

`.htaccess` : `RewriteEngine On`, `RewriteCond %{REQUEST_FILENAME} !-f`, `RewriteCond %{REQUEST_FILENAME} !-d`, `RewriteRule ^ index.php [L]`. `index.php` : bootstrap → parse `REQUEST_URI` sans BASE_URL → dispatch table `['' => 'pages/home.php', …]` → si fichier existe `require`, sinon 404 (`http_response_code(404)` + page simple).

- [ ] **Step 3: Écrire `includes/header.php` + `includes/footer.php`**

Transcription du JSX `Header.jsx`/`Footer.jsx`/`Layout.jsx` : nav depuis `get_section('nav_links')`, logo, CTA contact, liens légaux footer, `<?= url(...) ?>` partout, `<link rel="stylesheet" href="<?= url('/assets/css/site.css') ?>">`, script `assets/js/main.js` en defer. Omettre les placeholders React (`<Outlet/>`).

- [ ] **Step 4: `assets/js/main.js` — interactivité minimale du layout**

Menu mobile (toggle classe sur `<body>`), cookie consent (localStorage `apsi_consent`, masque la bannière), reveal au scroll (`IntersectionObserver` sur `.reveal`), lien actif nav selon `location.pathname` (sans préfixe base : comparer `pathname.replace(BASE, '')` injecté en `window.APP_BASE`).

- [ ] **Step 5: Page factice `pages/home.php` + vérif live**

Home = header + `<h1>APSI-CG</h1>` + footer (le contenu réel vient T4).

Run: `D:\Myserver\php\php.exe -l index.php` puis `Invoke-WebRequest http://localhost/apsi-site/ -UseBasicParsing`
Expected: `No syntax errors` ; 200 ; le HTML contient `/apsi-site/assets/css/site.css` et le menu.

- [ ] **Step 6: Vérifier la réécriture des URLs propres**

Run: `Invoke-WebRequest http://localhost/apsi-site/contact -UseBasicParsing` (route inconnue pour l'instant)
Expected: 404 **PHP** (page 404 du routeur), pas 404 Apache — la réécriture fonctionne.

- [ ] **Step 7: Commit**

```bash
git add index.php .htaccess config includes assets _react_backup/src/styles/global.css 2>/dev/null; git add assets/css/site.css
git commit -m "feat: squelette php routeur layout public"
```

---

### Task 4: Icônes SVG + helper `icon()` + défauts de contenu

**Files:**
- Create: `includes/icons.php`, `includes/content-defaults.php`
- Consume: `_react_backup/src/lib/icons.js` (liste des noms), `_react_backup/src/data/content.js` (défauts)

**Interfaces:**
- Produces:
  - `icon(string $name, int $size = 24): string` — SVG inline lucide-style ; repli = SVG flèche si inconnu ; noms exacts à couvrir : les ~35 importés dans `icons.js` (ShieldCheck, Bug, ScrollText, GraduationCap, Siren, CloudCog, Landmark, ShoppingCart, Building2, Factory, FileSearch, LineChart, Rocket, MessageCircle, Scale, Users, Award, Search, Megaphone, Lock, Network, Handshake, Lightbulb, CalendarDays, Trophy, MapPin, Target, Eye, HeartHandshake, Mail, Phone, Clock + getIcon de base)
  - `content_defaults(): array` — tableau PHP des défauts `content.js` (mêmes clés que `SECTION_TO_KEY` de ContentContext), chemins sans préfixe
  - `section(string $name)` — `get_section($name) ?? content_defaults()[NAME]` (les deux combinés)

- [ ] **Step 1: Écrire `includes/icons.php`**

`icon()` : `match($name)` ou tableau `name => '<path d="…"/>'`, wrap `<svg width=$size height=$size viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`. Repli : path flèche →. Chemins SVG copiés depuis le source lucide (répertoire `_react_backup/node_modules` absent — prendre les paths standard lucide 24×24 connus, ou extraire via `npm view` ; au minimum les 35 noms ci-dessus).

- [ ] **Step 2: Vérifier `icon()`**

Run: `D:\Myserver\php\php.exe -r "require 'includes/icons.php'; echo icon('ShieldCheck'), icon('zzz');"`
Expected: 2 balises `<svg`, la 2e = repli.

- [ ] **Step 3: Écrire `includes/content-defaults.php`**

Transcrire les constantes de `content.js` en PHP (`$DEFAULTS['COMPANY'] = [...]`, …) pour **toutes** les clés de `SECTION_TO_KEY` sauf `BLOG_POSTS` (vient de la table). Chemins `/team/…` sans préfixe. `section($name)` normalise le nom (`team` → clé) et merge objet-sur-objet comme `buildContent` (`array_replace_recursive` sur objets, remplacement sur listes).

- [ ] **Step 4: Vérifier le repli**

Run: `D:\Myserver\php\php.exe -r "require 'includes/bootstrap.php'; var_export(section('faqss') !== null);"`
Expected: `true` (défaut local) — et avec une section existante en base, la base l'emporte.

- [ ] **Step 5: Commit**

```bash
git add includes/icons.php includes/content-defaults.php
git commit -m "feat: icons svg helper et defauts de contenu"
```

---

### Task 5: Page Home complète

**Files:**
- Create: `pages/home.php`
- Consume: `section()`, `icon()`, `url()` ; référence : `_react_backup/src/pages/Home.jsx`

**Interfaces:**
- Produces: HTML de la home (hero carousel, stats counters, features, why_choose, process, testimonials, CTA, newsletter) — aucune API, tout au rendu.

- [ ] **Step 1: Transcrire `Home.jsx` → `pages/home.php`**

Sections dans l'ordre du JSX. Carousel hero : `<div class="hero-slides">` + images `section('HERO_SLIDES')` via `url()` ; JS de rotation dans `main.js` (fonction `initHeroCarousel`). Stats : `data-count` + `data-suffix` pour le counter JS. Icônes : `<?= icon($item['icon']) ?>`. Newsletter : `<form method="post" action="<?= url('/newsletter') ?>">` (traitement T8).

- [ ] **Step 2: `php -l` + smoke**

Run: `D:\Myserver\php\php.exe -l pages/home.php` ; `Invoke-WebRequest http://localhost/apsi-site/ -UseBasicParsing`
Expected: 0 erreur syntaxe ; 200 ; le HTML contient `Taux de satisfaction` (stats DB), ≥ 3 `<svg`, et **aucun** `src="/team` non préfixé (chercher `src="/team` → 0 occurrence, attendu `src="/apsi-site/team`).

- [ ] **Step 3: Commit**

```bash
git add pages/home.php assets/js/main.js
git commit -m "feat: page accueil php"
```

---

### Task 6: Pages publiques statiques (10 pages)

**Files:**
- Create: `pages/about.php`, `pages/services.php`, `pages/projects.php`, `pages/team.php`, `pages/pricing.php`, `pages/faq.php`, `pages/commissions.php`, `pages/mentions-legales.php`, `pages/cookies.php`, `pages/politique-confidentialite.php`
- Modify: `index.php` (routes), `assets/js/main.js` (accordion FAQ)

**Interfaces:**
- Consumes: `section()`, `icon()`, `url()`, `header/footer`
- Produces: routes `/a-propos`, `/services`, `/projets`, `/equipe`, `/tarifs`, `/faq`, `/commissions`, `/mentions-legales`, `/cookies`, `/politique-confidentialite`

- [ ] **Step 1: Router — ajouter les 10 routes dans `index.php`**

Table de routes += les chemins ci-dessus vers leurs fichiers.

- [ ] **Step 2: Transcrire les pages courtes (about, services, projects, pricing, commissions)**

Référence JSX homonymes ; services = liste `section('services')` + `icon()` ; FAQ accordion JS : bouton toggle `.faq-item.open`.

- [ ] **Step 3: Transcrire team, faq, mentions, cookies**

Team : `section('team')` + `section('extra_team')`, images `url()`. Mentions/cookies : HTML statique du JSX (pages légales).

- [ ] **Step 4: Transcrire `politique-confidentialite.php` (+597 lignes)**

Copie fidèle du JSX actuel (dernier état local, contenus RGPD) — div/section sémantiques, pas de JSX (remplacer `{`…`}` par du PHP/HTML échappé `e()`).

- [ ] **Step 5: Smoke des 10 pages**

Run:
```powershell
$pages = 'a-propos','services','projets','equipe','tarifs','faq','commissions','mentions-legales','cookies','politique-confidentialite'
foreach ($p in $pages) { try { $r = Invoke-WebRequest "http://localhost/apsi-site/$p" -UseBasicParsing; "$($r.StatusCode) $p" } catch { "ERR $p" } }
```
Expected: 10× `200`. Bonus : `politique-confidentialite` contient « RGPD » ou « responsable du traitement ».

- [ ] **Step 6: Commit**

```bash
git add pages/ index.php assets/js/main.js
git commit -m "feat: pages publiques statiques"
```

---

### Task 7: Pages dynamiques — blog, formations, événements, actualités, téléchargements

**Files:**
- Create: `pages/blog.php`, `pages/blog-post.php`, `pages/formations.php`, `pages/training-detail.php`, `pages/evenements.php`, `pages/actualites.php`, `pages/telechargements.php`
- Modify: `index.php` (routes avec paramètres)

**Interfaces:**
- Consumes: `db()`, `section()`
- Produces: routes `blog`, `blog/{slug}`, `formations`, `formations/{slug}`, `evenements`, `actualites`, `telechargements` ; SQL : `SELECT … FROM blog_posts WHERE published=1` (liste + détail par slug), `trainings` (+ `training_registrations` pour le compteur), `events` (à venir triés par date), `download_files` (liste + lien + compteur si la table a un champ vues).

- [ ] **Step 1: Routes dynamiques dans `index.php`**

Pattern : `preg_match('#^blog/([a-z0-9-]+)$#', $path, $m)` → `pages/blog-post.php` avec `$SLUG = $m[1]` (idem `formations/{slug}`).

- [ ] **Step 2: `pages/blog.php` + `pages/blog-post.php`**

Liste : image, date, catégorie, extrait, lien `url('/blog/'.$slug)` ; 404 si slug inconnu (`http_response_code(404)`). Détail : corps `body` affiché (contenu HTML déjà propre — ne pas échapper si le corps est du HTML édité ; titre/extrait `e()`).

- [ ] **Step 3: `pages/formations.php` + `pages/training-detail.php`**

Liste formations actives depuis `trainings` + défauts `section('trainings')` si table vide ; détail par slug avec bloc d'inscription (formulaire POST → T8).

- [ ] **Step 4: `pages/evenements.php`, `pages/actualites.php`, `pages/telechargements.php`**

Événements : `events` WHERE date >= today ORDER BY date (repli `section('events')`). Actualités : mélange blog + événements (comme Actualites.jsx). Téléchargements : `download_files` avec lien de téléchargement + `url()`.

- [ ] **Step 5: Smoke dynamique**

Run: pages `blog`, `formations`, `evenements`, `actualites`, `telechargements` → 200 ; `blog/inexistant` → 404 ; `blog` contient ≥ 1 `article` si la base en a (sinon état vide propre avec message).

- [ ] **Step 6: Commit**

```bash
git add pages/ index.php
git commit -m "feat: pages dynamiques blog formations evenements actualites telechargements"
```

---

### Task 8: Formulaires publics — contact, newsletter, consentements, inscription

**Files:**
- Create: `includes/forms.php`, `pages/contact.php`
- Modify: `index.php` (POST routes), `pages/formations.php`/`training-detail.php` (lien formulaire)

**Interfaces:**
- Produces:
  - `POST /contact` → INSERT `contact_messages` (full_name, email, message, ip, created_at) + flash + redirect
  - `POST /newsletter` → INSERT `newsletter_subscribers` (email unique → gérer duplicate avec message)
  - `POST /consent` (cookie banner) → INSERT `consents` (ou simple cookie PHP `apsi_consent=1` — choix : table `consents` pour la conformité, colonnes selon schéma existant)
  - `POST /formations/{slug}/inscription` → INSERT `training_registrations`
  - Flash messages : `set_flash(string $type, string $msg)` / `get_flash(): ?array` en session, affichés dans header

- [ ] **Step 1: Helpers flash + CSRF branchés sur les POST du routeur**

`index.php` : si méthode POST → `csrf_check()` (403 sur échec) puis dispatch des handlers.

- [ ] **Step 2: `pages/contact.php` (formulaire + carte/cards) + handler**

Champs selon Contact.jsx (nom, email, sujet/message). Validation : nom+message requis, email `filter_var`. Insertion + redirect `url('/contact?ok=1')`.

- [ ] **Step 3: Newsletter, consent, inscription formation**

Même pattern. Newsletter : `ON DUPLICATE KEY` ou catch 1062 → flash info « déjà inscrit ».

- [ ] **Step 4: Test manuel live (pas de framework)**

Run (formulaires via `Invoke-WebRequest -Method Post -Body` avec jeton récupéré du HTML) :
- contact avec `_csrf` valide → 302 + ligne en base (`SELECT COUNT(*) FROM contact_messages`)
- contact sans `_csrf` → 403
- newsletter double → 2× même email gérable, 1 ligne en base

Expected: conforme ; nettoyer les lignes de test après (`DELETE`).

- [ ] **Step 5: Commit**

```bash
git add includes/forms.php pages/contact.php index.php pages/
git commit -m "feat: formulaires contact newsletter consentement inscription"
```

---

### Task 9: Auth admin — login, logout, forgot, reset

**Files:**
- Create: `includes/auth.php`, `admin/login.php`, `admin/forgot-password.php`, `admin/reset-password.php`, `admin/logout.php`
- Modify: `index.php` (routes admin auth)

**Interfaces:**
- Produces:
  - `current_user(): ?array` (ligne users via `$_SESSION['user_id']`, vérifie `active=1`)
  - `login(string $email, string $password): bool` (`password_verify`, régénère session)
  - `require_admin(): void` (sinon `redirect(url('/admin/login'))`)
  - `csrf_field()` dans chaque formulaire
  - Routes : `/admin/login`, `/admin/forgot-password`, `/admin/reset-password?token=…`, `/admin/logout` (POST)
  - Reset : INSERT `password_reset_tokens` (token bin2hex(32), expires +1 h) ; en local sans SMTP, afficher le lien de reset dans le flash/page (choisi : pas de dépendance mail)

- [ ] **Step 1: `includes/auth.php` + routes**

Session : `session_regenerate_id(true)` au login. Tentatives de login : simple compteur en session (5 → blocage 5 min) pour éviter le brute force basique.

- [ ] **Step 2: Pages login/forgot/reset**

Transcription visuelle de `Login.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx` (formulaire + messages). Reset : vérifie token non expiré/non utilisé → `password_hash` nouveau mdp → UPDATE users + marque token used.

- [ ] **Step 3: Test live login**

Run: POST `/admin/login` corps `email=admin@apsi-cg.org&password=<mdp>` — d'abord initialiser le hash : script one-shot `tmp/set-admin-pass.php` (`password_hash('Apsi2026!', PASSWORD_DEFAULT)` sur l'admin existant) — puis login → 302 `/admin/apercu` ; `/admin/apercu` sans cookie → redirect login ; avec cookie → 200.

- [ ] **Step 4: Commit**

```bash
git add includes/auth.php admin/login.php admin/forgot-password.php admin/reset-password.php admin/logout.php index.php tmp/set-admin-pass.php
git commit -m "feat: auth admin sessions php"
```

---

### Task 10: Coque admin — layout, navigation, dashboard, profil

**Files:**
- Create: `admin/_header.php`, `admin/_footer.php`, `admin/dashboard.php`, `admin/profile.php`, `assets/css/admin.css`
- Modify: `index.php` (routes `admin/apercu`, `admin/profil`)

**Interfaces:**
- Consumes: `require_admin()`, `current_user()`
- Produces: gabarit admin (sidebar nav listant les modules de `modules.jsx` — libellés exacts : Aperçu, Contenu du site, Articles, Catégories, Événements, Téléchargements, Newsletter, Formations, Membres, Cotisations, Archivage, Collaboratif, Facturation, Profil), CSS admin (copie/adaptation `admin.css` React), dashboard avec KPI (compteurs SQL : articles, membres, messages, inscriptions), profil = changement de mot de passe (`password_verify` ancien).

- [ ] **Step 1: `admin/_header.php` + `_footer.php` + `admin.css`**

Transcription `AdminLayout.jsx` : sidebar, lien déconnexion POST avec CSRF, `require_admin()` en haut de `_header.php`.

- [ ] **Step 2: Dashboard + profil**

Dashboard : 4 cartes compteurs + liens rapides. Profil : formulaire changement mdp (ancien requis).

- [ ] **Step 3: Smoke admin**

Run: sans session `/admin/apercu` → 302 login ; avec session → 200 + sidebar contenant « Contenu du site » et « Facturation » ; changement mdp avec mauvais ancien → message d'erreur.

- [ ] **Step 4: Commit**

```bash
git add admin/ assets/css/admin.css index.php
git commit -m "feat: coque admin layout dashboard profil"
```

---

### Task 11: Admin Contenu — éditeur de sections + schémas

**Files:**
- Create: `admin/contenu.php`, `admin/section-edit.php`, `admin/schemas.php`, `includes/section-save.php`
- Modify: `index.php`

**Interfaces:**
- Consumes: `require_admin()`, `csrf_*`, tables `content_sections`
- Produces:
  - `GET /admin/contenu` — liste des sections (name, nb items, updated_at) comme `content.js` GET admin
  - `GET /admin/contenu/{name}` — éditeur générique piloté par `admin/schemas.php`
  - `POST /admin/contenu/{name}` — validation via le schéma puis UPSERT `content_sections` (`json_encode` des données nettoyées)
  - `admin/schemas.php` : transcription **intégrale** de `_react_backup/src/admin/schemas.js` en tableau PHP (`['label' => …, 'kind' => 'object|list|strings', 'fields' => […]]` avec types text/textarea/number/boolean/icon/url/image/strings/group) — les 4 sections TEAM/EXTRA_TEAM/BRANDS/IMAGES y figurent et sont éditables (plus aucun `LOCAL_ONLY_KEYS`)

- [ ] **Step 1: Transcrire `schemas.js` → `admin/schemas.php`**

Toutes les clés de `SCHEMAS` (company, nav_links, features, services, stats, stat_check, skill_tags, why_choose, process, …, team, extra_team, brands, images, …). Copie fidèle des labels français.

- [ ] **Step 2: Éditeur générique `admin/section-edit.php`**

Boucle sur les fields du schéma : text/textarea/number/checkbox/icon(select des noms `icons.php`)/url/image(champ chemin + aperçu)/strings(liste ajout-suppr)/group(objet imbriqué)/list(dupliquable — reconstruire la structure depuis `$_POST` indexée). Sortie : `$data` structuré → `json_encode(JSON_UNESCAPED_UNICODE)`.

- [ ] **Step 3: Liste + save + routes**

`admin/contenu.php` liste avec lien éditer. POST : `csrf_check()` → validateur minimal (champ requis si `required` dans schéma) → UPSERT avec `updated_by = current_user()['id']`.

- [ ] **Step 4: Test live édition**

Run: login admin → `GET /admin/contenu/brands` 200 contenant `min_pme` ; POST modif d'un libellé → redirect liste → `SELECT data` en base contient la modif ; POST sans CSRF → 403. Remettre la valeur d'origine après test.

- [ ] **Step 5: Commit**

```bash
git add admin/contenu.php admin/section-edit.php admin/schemas.php includes/section-save.php index.php
git commit -m "feat: admin contenu editeur de sections"
```

---

### Task 12: Admin CRUD — articles, événements, téléchargements, catégories

**Files:**
- Create: `admin/blog-list.php`, `admin/blog-edit.php`, `admin/events-list.php`, `admin/events-edit.php`, `admin/downloads-list.php`, `admin/downloads-edit.php`, `admin/categories.php`
- Modify: `index.php`

**Interfaces:**
- Produces: CRUD complet (liste + create + edit + delete + toggle published) sur `blog_posts`, `events`, `download_files`, `blog_categories` ; helpers partagés : `slugify(string $t): string` (même algo que `server/content.js` : NFD, strip accents, `[a-z0-9-]`, slice 80), `admin_list_header()` ; upload image éventuel = champ chemin existant (pas de upload binaire dans cette tâche — champ URL/chemin, comme le permettait l'admin React via images existantes ; l'upload fichier si présent dans DownloadEditor/EventEditor : `move_uploaded_file` vers `public/uploads/` avec nom aléatoire)

- [ ] **Step 1: `slugify()` + pattern liste CRUD**

Helper dans `includes/helpers.php` + squelette liste (tableau, boutons Éditer/Supprimer POST CSRF).

- [ ] **Step 2: Blog list/edit** — champs title, slug (auto), date, category, excerpt, image, body (textarea), published ; validations titre requis, slug unique (409→message).

- [ ] **Step 3: Events + Downloads list/edit** — colonnes selon tables existantes (`events`, `download_files` — lire le schéma via `DESCRIBE` si doute, s'appuyer sur les colonnes du JSX éditeur).

- [ ] **Step 4: Catégories** — CRUD simple `blog_categories` (ou champ distinct selon le fonctionnement actuel de Categories.jsx — vérifier le fichier dans `_react_backup`).

- [ ] **Step 5: Test live**

Run: créer un article de test via POST → présent en base + visible sur `/blog` (published=1) ; le supprimer → absent ; slug unique en double → message erreur. Nettoyer.

- [ ] **Step 6: Commit**

```bash
git add admin/ includes/helpers.php index.php
git commit -m "feat: admin crud articles evenements telechargements categories"
```

---

### Task 13: Admin modules métier — membres, cotisations, formations, facturation, archivage, collaboratif, newsletter, messages

**Files:**
- Create: `admin/membres.php`, `admin/cotisations.php`, `admin/formations.php`, `admin/facturation.php`, `admin/archivage.php`, `admin/collaboratif.php`, `admin/newsletter.php`, `admin/messages.php` (contact_messages — sous-écran si le JSX n'en a pas, listé pour la traction)
- Modify: `index.php`

**Interfaces:**
- Produits : chaque écran = liste + actions basiques (voir `modules.jsx` et les écrans React correspondants pour le périmètre exact : Membres = CRUD members ; Cotisations = CRUD cotisations ; Formations = CRUD trainings ; Facturation = CRUD invoices + documents ; Archivage = documents archivés ; Collaboratif = projects/tasks ; Newsletter = liste subscribers + suppression/export). Actions POST avec CSRF. Portée : **lecture + écriture simples** (pas de logique métier fine — la logique de l'API Hono existante est la référence quand un écran React l'appelait).

- [ ] **Step 1: Membres + Cotisations** (CRUD listé)

- [ ] **Step 2: Formations + Facturation** (CRUD ; invoices liées members si FK)

- [ ] **Step 3: Archivage + Collaboratif** (documents/projects/tasks — listes + statuts)

- [ ] **Step 4: Newsletter + Messages** (listes, suppression, marquer lu pour messages)

- [ ] **Step 5: Smoke complet admin**

Run : sans session, les 8 URLs → 302 login ; avec session → 200 ; créer+supprimer 1 ligne test sur chaque table CRUD concernée → compteurs inchangés après nettoyage.

- [ ] **Step 6: Commit**

```bash
git add admin/ index.php
git commit -m "feat: admin modules membres cotisations formations facturation archivage collaboratif newsletter"
```

---

### Task 14: Nettoyage final + vérification globale

**Files:**
- Modify: `.gitignore` (retirer entrées vite/node si besoin, ajouter `_react_backup/node_modules` si présent), éventuellement supprimer `tmp/extract-sections.mjs`
- Verify-only : tout le site

**Interfaces:**
- Produces: état final propre, site 100 % PHP, rapport de vérif.

- [ ] **Step 1: Vérifier qu'aucune dépendance Node ne subsiste dans le chemin actif**

Run: `Test-Path package.json` (racine) ; `Test-Path index.html` (racine)
Expected: `False` (tout est dans `_react_backup/` ou supprimé).

- [ ] **Step 2: Smoke global pages publiques (19)**

Script one-shot `tmp/smoke-public.ps1` : liste des 19 URLs → attendu 200 ; 3 URLs inconnues → 404. Compter PASS/FAIL.

- [ ] **Step 3: Smoke admin (sans session = redirect, avec session = 200)**

Liste des ~20 URLs admin de la nav (voir `modules.jsx`) → sans cookie : 302 vers login ; avec cookie admin : 200.

- [ ] **Step 4: Vérif intégrité images/liens home**

Run: GET `/` → parser `src=`/`href=` locaux → chacun préfixé `/apsi-site/` et répond 200 (boucle Invoke-WebRequest). Expected: 0 lien cassé.

- [ ] **Step 5: Commit final**

```bash
git add -A
git commit -m "feat: verification globale et nettoyage fin reecriture php"
```

---

## Ordre d'exécution et dépendances

T1 → T2 (a besoin de content.js encore lisible, déplacé dans T1) → T3 → T4 → T5 → T6/T7 (indépendantes entre elles, après T4) → T8 (après T6 pour le formulaire contact) → T9 → T10 (après T9) → T11 (après T10) → T12/T13 (après T10, indépendantes entre elles) → T14 (dernier).

Chaque tâche se termine par un site/écran vérifiable + un commit. Pas de « tout casser » en cours de route : l'admin React étant en `_react_backup`, le site PHP monte par couches pendant que rien d'autre ne sert l'ancien.
