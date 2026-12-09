# APSI-CG — Fin de la fonction site bilingue (FR/EN)

**Date :** 2026-12-06
**Statut :** approuvé (approche validée en conversation)
**Taille :** moyen — ~10 fichiers existants modifiés + 1 nouveau fichier de traductions

## Intent / Pourquoi

Le site (SPA React servie depuis `dist/` via Apache, alias `/apsi-site`) a une fonction bilingue partiellement livrée : `LangContext.jsx` (dictionnaire FR/EN + toggle FR/EN dans le header), Header/Footer/Newsletter/PageHero/InnerDoc et 14 pages sont traduits. Le travail est **non commité**. Mais la page d'accueil, le détail de formation, les 3 pages légales, deux composants et surtout **tout le contenu issu de la base** (`content_sections` via API) restent en français : en mode EN, le site affiche encore massivement du français. L'utilisateur veut « tout le site traduit ».

## Approches considérées

1. **Tout côté frontend** — dictionnaires étendus dans le code. Zéro changement base/admin/API. Si l'admin modifie une section FR, l'EN diverge (correction manuelle rapide).
2. **Contenu bilingue dans la base** — champs `_en` dans les sections, onglet EN dans l'éditeur admin, colonnes `title_en`… pour blog/formations, migration D1. Vrai bilinguisme jusqu'à l'admin, mais chantier lourd (admin, schémas, API, migration) sans bénéfice proportionnel.
3. **Hybride (CHOISIE)** — sections marketing fixes traduites côté frontend (comme les 14 pages déjà faites) ; contenu rédactionnel admin (articles, formations, événements) laissé FR en mode EN. Cohérente avec le travail existant, livrable rapidement.

## Décisions

- **Pattern de traduction** = celui déjà en place : `useLang()` + `t("group.key")` pour l'UI (nav, boutons, titres) et `lang === "en" ? … : …` / `pick(fr, en)` pour les textes ponctuels. Aucun pattern nouveau.
- **Sections de contenu (features, services, hero, FAQ, pricing…) = overlay frontend** : nouveau fichier `src/data/contentEn.js` exportant `CONTENT_EN` — même structure que `DEFAULTS` de `ContentContext`, couvrant les sections rendues par les pages publiques (liste ci-dessous). Un helper `useLocalizedContent()` (dans `ContentContext.jsx`) retourne le contenu merge : en mode `en`, les sections pour lesquelles `CONTENT_EN` a une version remplacent le FR ; sinon repli FR. Les pages publiques passent de `useContent()` à `useLocalizedContent()` uniquement là où du contenu traduit est affiché.
- **Contenu rédactionnel reste FR en mode EN** : `BLOG_POSTS` (API), lignes `events`, lignes `trainings`, `trainingCatalog.js`. Pas de colonnes `*_en`, pas de changement admin/API/base.
- **`COMPANY`, logos (`BRANDS`), images, noms propres** : pas de traduction (noms/addresses).
- **Langue stockée en `localStorage["apsi-lang"]`** (existant) — pas de variantes d'URL `?lang=` / sous-domaines (hors périmètre).
- **Admin 100 % FR** (hors périmètre).
- **Bug existant corrigé** : `t("lang.label")` utilisé par Header mais clé absente → ajout du groupe `lang` dans les deux langues.

## Périmètre (fichiers)

**Nouveau :**
- `src/data/contentEn.js` — overlay EN des sections de contenu.

**Modifiés :**
- `src/context/LangContext.jsx` — + clé `lang.label` ; + groupes `cta`, `cookieConsent` (+ `cats.*`) ; enrichir `sections` existant si besoin. **Livré** : les groupes annoncés `home`, `training`, `cookies`, `legal`, `privacy` ont été remplacés en exécution par des ternaires `lang === "en"` / `pick()` dans les pages concernées (équivalent fonctionnel, 0 clé `t()` orpheline) — ne pas chercher `t("privacy.*")`.
- `src/context/ContentContext.jsx` — + `useLocalizedContent()`.
- `src/pages/Home.jsx` — tous les textes en dur (héros, à-propos, projets, services, process, partenaires, blog) + alt/aria via `t()`/`CONTENT_EN`.
- `src/pages/TrainingDetail.jsx` — intégralité des textes UI.
- `src/pages/MentionsLegales.jsx`, `src/pages/Cookies.jsx`, `src/pages/PolitiqueConfidentialite.jsx` — intégralité du texte (≈38 Ko pour la politique de confidentialité).
- `src/components/CtaSection.jsx`, `src/components/CookieConsent.jsx` — textes fixes.
- Pages déjà traduites : uniquement si un `useContent()` y affiche du contenu de section non couvert par l'overlay (vérification au passage).

**Sections à couvrir dans `CONTENT_EN`** (utilisées par les pages publiques, vérifié par grep) : `HERO`, `FEATURES`, `SERVICES`, `PROCESS`, `WHY_CHOOSE`, `STATS`, `STAT_CHECK`, `SKILL_TAGS`, `QUOTE`, `VALUES`, `MEMBER_BENEFITS`, `TESTIMONIALS`, `FAQS`, `PRICING`, `COMMISSIONS`, `PROJECTS`, `CONTACT_CARDS`, `DOWNLOADS`, `TEAM`, `EXTRA_TEAM`, `EVENTS` (fallback statique). **Exclues :** `BLOG_POSTS`, `BRANDS`, `IMAGES`, `COMPANY`, `NAV_LINKS`.

## Non-goals / Anti-goals

- Aucune modification de l'API, de D1/MySQL, de l'admin ou des schémas de sections.
- Pas de traduction des articles, formations (contenu catalogue + DB) ni des événements rédigés.
- Pas de SEO par langue (URLs/canonical/hreflang) — le site reste une SPA avec toggle client.
- Pas de refonte du pattern existant (pas d'i18n library type i18next).

## Contraintes

- Build : `npm run build:local` (mode `xampp` → `base: "/apsi-site/"`) depuis `_react_backup/` → `../dist` servi par Apache. `php -l` non applicable ; vérif = build vert + smoke HTTP sur `http://localhost/apsi-site/`.
- Le travail bilingual non commité existant (21 fichiers modifiés + `LangContext.jsx`/`InnerDoc.jsx` non trackés) sera commité en même temps, en stagant des chemins explicites (jamais `git add -A` — hazard d'agent parallèle connu sur d'autres projets ; ici le tree ne montre que du travail bilingue + `_react_backup/server/.gitignore` à laisser non stagé sauf si lié).
- Style : garder la casse/format des textes FR existants ; traductions EN naturelles (anglais professionnel, pas de traduction littérale).

## Vérification

1. `npm run build:local` sans erreur dans `_react_backup/`.
2. `Invoke-WebRequest http://localhost/apsi-site/` → 200 ; le bundle JS référencé par `dist/index.html` existe.
3. Le JS construit contient les nouvelles chaînes EN (grep sur `dist/assets/*.js` : ex. « Build your information security skills » déjà présent, + nouvelles clés du groupe `privacy`/`home`).
4. Aucune occurrence restante de `t("lang.label")` sans clé (grep `lang.label` dans le dictionnaire).
5. Relevé FR résiduel : grep des textes FR connus dans les pages traitées — ils doivent exister deux fois (branche FR + pas de suppression), et les textes EN doivent exister aussi.
6. Pages smoke : `/`, `/formations`, `/formations/<slug>`, `/mentions-legales`, `/cookies`, `/politique-confidentialite` → 200 sans erreur console bloquante (build).

## Ce qui reste au builder

Implémenter dans l'ordre : (1) `LangContext` clés manquantes + (2) `CONTENT_EN` + `useLocalizedContent()`, (3) Home, (4) TrainingDetail, (5) pages légales ×3, (6) CtaSection + CookieConsent, (7) audit final des pages déjà traduites (sections non couvertes), (8) build + smoke, (9) commit explicite puis build de vérification. Chaque étape reste vérifiable par build vert.
