# APSI-CG — Fin de la fonction bilingue (FR/EN) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Traduire en anglais les parties encore 100 % FR du site public APSI-CG (accueil, détail formation, pages légales, composants, sections de contenu issues de la base) sans toucher à l'API, à la base ni à l'admin.

**Architecture:** SPA React 19 + Vite 7, toggle FR/EN existant via `LangContext` (localStorage `apsi-lang`). Le contenu éditable vient de l'API (`content_sections`) et sera doublé d'un overlay frontend `CONTENT_EN` appliqué par un nouveau hook `useLocalizedContent()`. Pages restantes traduites avec le pattern établi : `t("group.key")` pour l'UI réutilisée, ternaires `lang === "en" ? … : …` pour le texte propre à une page.

**Tech Stack:** React 19, react-router-dom 7, Vite 7 (mode `xampp` → `base "/apsi-site/"`), lucide-react. Pas de framework de test : vérifications = build vert + greps sur le bundle + smoke HTTP.

**Spec:** `docs/superpowers/specs/2026-12-06-apsi-bilingual-design.md`

## Global Constraints

- **FR = source de vérité** ; contenu rédactionnel admin (`BLOG_POSTS`, lignes `events`/`trainings`, `trainingCatalog.js`) **reste FR en mode EN** — pas de colonnes `*_en`, pas de changement admin/API/base/D1.
- Sections de contenu traduites **uniquement** par l'overlay frontend `CONTENT_EN` (les valeurs FR affichées viennent de l'API ; l'EN est un snapshot — divergence acceptée, corrigée dans `contentEn.js`).
- Pattern imposé : `useLang()` + `t()` (UI réutilisée) / ternaires `lang === "en" ? … : …` (texte local). **Aucune** lib i18n (pas d'i18next…).
- Sections **exclues** de l'overlay : `BLOG_POSTS`, `BRANDS`, `IMAGES`, `COMPANY`, `NAV_LINKS`, `HERO.slides` (champs images jamais dans `CONTENT_EN`).
- Build : `npm run build:local` **dans `_react_backup/`** puis copier `_react_backup/dist/*` vers la racine `dist/` (Apache sert `Alias /apsi-site "D:/Myserver/htdocs/apsi-site/dist"`). JAMAIS `npm run build` (sans `:local` → base `/` → site cassé).
- Git : **jamais `git add -A`** — chemins explicites, `git diff --cached --name-only` avant chaque commit. Ne pas stager `_react_backup/server/.gitignore` (non lié).
- Textes EN : anglais professionnel naturel, pas de traduction littérale ; conserver la casse/format FR (ex. `En savoir plus` → `Learn more`).
- Chaque tâche se termine par **build vert + commit**.

## Review Focus

1. **Section FR qui fuit en mode EN** (overlay incomplet) — test : T8 croise la liste des sections rendues par les pages publiques (grep `useLocalizedContent`/désctructuration `content:`) contre les clés de `CONTENT_EN` ; toute section manquante est ajoutée.
2. **Mauvais build (base `/` au lieu de `/apsi-site/`)** → CSS/JS 404 — test : T9 vérifie que `dist/index.html` racine référence `assets/index-*.js` **et** que le HTML servi contient `/apsi-site/assets/`.
3. **`t("clé.absente")` → le path brut s'affiche** (bug connu `lang.label`) — test : T2 puis T8 listent tous les `t("…")` des fichiers traités et vérifient chaque clé dans `translations` (grep croisé) ; T8 le refait sur **tous** les fichiers du src.
4. **L'admin basculerait en EN** — test : T8 grep `useLocalizedContent` dans `src/admin/` → 0 occurrence (l'admin reste sur `useContent`).
5. **Copie du build vers `dist/` racine oubliée** → Apache sert l'ancien bundle — test : T9 compare le hash JS référencé par `_react_backup/dist/index.html` et par `dist/index.html` racine → identiques.

---

### Task 1: Build de l'existant + checkpoint commit du bilinguisme partiel

**Files:**
- Build only : `_react_backup/` → `_react_backup/dist/` puis copie vers `dist/` racine
- Commit : les 21 fichiers modifiés + 2 non trackés du travail bilingue existant (liste dans Step 2)

**Interfaces:**
- Produits : arbre de travail propre ; `LangContext.jsx`, `InnerDoc.jsx` trackés ; base de comparaison pour les diffs suivants.

- [ ] **Step 1: Build de vérification**

Run (depuis `D:\Myserver\htdocs\apsi-site\_react_backup`):
```powershell
npm run build:local
```
Expected: build Vite OK, 0 erreur. Puis copier le résultat :
```powershell
Copy-Item -Path "D:\Myserver\htdocs\apsi-site\_react_backup\dist\*" -Destination "D:\Myserver\htdocs\apsi-site\dist\" -Recurse -Force
```

- [ ] **Step 2: Vérifier le contenu du commit**

Run: `git status --short` puis `git diff --stat`
Expected: les fichiers modifiés = travail bilingue only :
`_react_backup/index.html`, `src/main.jsx`, `src/styles/global.css`, composants `Header/Footer/Newsletter/PageHero`, pages `About Actualites Blog BlogPost Commissions Contact Evenements FAQ Formations Pricing Projects Services Team Telechargements` ; non trackés : `src/context/LangContext.jsx`, `src/components/InnerDoc.jsx`.
Ne **PAS** stager `_react_backup/server/.gitignore`.

- [ ] **Step 3: Commit du checkpoint**

```bash
git add _react_backup/index.html _react_backup/src/main.jsx _react_backup/src/styles/global.css _react_backup/src/components/Header.jsx _react_backup/src/components/Footer.jsx _react_backup/src/components/Newsletter.jsx _react_backup/src/components/PageHero.jsx _react_backup/src/components/InnerDoc.jsx _react_backup/src/context/LangContext.jsx _react_backup/src/pages/About.jsx _react_backup/src/pages/Actualites.jsx _react_backup/src/pages/Blog.jsx _react_backup/src/pages/BlogPost.jsx _react_backup/src/pages/Commissions.jsx _react_backup/src/pages/Contact.jsx _react_backup/src/pages/Evenements.jsx _react_backup/src/pages/FAQ.jsx _react_backup/src/pages/Formations.jsx _react_backup/src/pages/Pricing.jsx _react_backup/src/pages/Projects.jsx _react_backup/src/pages/Services.jsx _react_backup/src/pages/Team.jsx _react_backup/src/pages/Telechargements.jsx
git diff --cached --name-only   # revérifier : rien hors liste
git commit -m "feat: fonction bilingue FR/EN — état partiel (lang context, header, 14 pages)"
```

---

### Task 2: LangContext — clés manquantes + CtaSection + CookieConsent

**Files:**
- Modify: `_react_backup/src/context/LangContext.jsx` (dictionnaires `fr` et `en`)
- Modify: `_react_backup/src/components/CtaSection.jsx`
- Modify: `_react_backup/src/components/CookieConsent.jsx`

**Interfaces:**
- Consumes: `useLang()` → `{ lang, t, pick }` (existant).
- Produits (nouvelles clés, **dans les deux langues `fr` et `en`**):
  - `lang.label` — aria-label du switch (« Langue » / « Language ») — corrige le bug `t("lang.label")` du Header.
  - `cta` : `trust`, `title`, `text`, `btn`, `alt` (textes actuels de CtaSection : « Confiance », « Rejoignez les 850+ entreprises… », « Prendre contact »…).
  - `cookieConsent` : `managerTitle`, `managerSub`, `acceptAll`, `rejectAll`, `save`, `manage`, `alwaysOn`, `banner` (phrase avec les 2 liens → construire en JSX avec `t()` + `<a>` existants), `cats` : `{ necessary: {label, desc}, analytics: {label, desc}, marketing: {label, desc} }` (reprendre les textes de `CookieConsentContext.jsx` l.16-29 pour le FR, traduire pour l'EN).

- [ ] **Step 1: Ajouter les groupes `lang`, `cta`, `cookieConsent` aux dicts `fr` et `en` de `LangContext.jsx`**

Reprendre exactement les textes FR des fichiers source listés ci-dessus (CtaSection.jsx ; CookieConsent.jsx ; CookieConsentContext.jsx l.16-29 pour `cats`). Traductions EN naturelles (ex. `managerTitle`: « Manage your cookie choices »).

- [ ] **Step 2: Traduire `CtaSection.jsx`**

Remplacer les 5 textes par `t("cta.trust")`, `t("cta.title")`, `t("cta.text")`, `t("cta.btn")`, `t("cta.alt")` (import `useLang`). Aucune autre modification.

- [ ] **Step 3: Traduire `CookieConsent.jsx`**

- Titre/paragraphe du manager → `t("cookieConsent.managerTitle")` / `managerSub`.
- Boutons → `t("cookieConsent.rejectAll")`, `acceptAll`, `save`.
- Badge → `t("cookieConsent.alwaysOn")`.
- Labels/descr. catégories → `t(\`cookieConsent.cats.${c.key}.label\`)` et `.desc` (clés `necessary|analytics|marketing` = `c.key` existants ; repli automatique de `t()` sur le path si clé absente → les 3 clés sont fournies à l'étape 1).
- Banner : garder les 2 `<a>` ; le texte autour → `t("cookieConsent.banner")` (texte FR contenant les libellés « politique Cookies »/« confidentialité » → mettre ces 2 fragments dans `bannerPre1/bannerMid/bannerPost` ou équivalent simple — choix du builder, sans JSX cassé).

- [ ] **Step 4: Vérifications build + bundle**

Run: `npm run build:local` (dans `_react_backup/`), puis grep sur `_react_backup/dist/assets/index-*.js` :
```powershell
Select-String -Path "_react_backup\dist\assets\index-*.js" -Pattern "Manage your cookie choices" -List
Select-String -Path "_react_backup\dist\assets\index-*.js" -Pattern "Gestion de vos choix de cookies" -List
Select-String -Path "_react_backup\dist\assets\index-*.js" -Pattern '"Langue"|"Language"' -List
```
Expected: les 3 trouvés (EN + FR + clé `lang.label`).

- [ ] **Step 5: Commit**

```bash
git add _react_backup/src/context/LangContext.jsx _react_backup/src/components/CtaSection.jsx _react_backup/src/components/CookieConsent.jsx
git commit -m "feat(bilingue): cles lang/cta/cookieConsent + traduction CtaSection et CookieConsent"
```

---

### Task 3: Overlay `CONTENT_EN` + hook `useLocalizedContent()`

**Files:**
- Create: `_react_backup/src/data/contentEn.js`
- Modify: `_react_backup/src/context/ContentContext.jsx` (ajout du hook, sans toucher à `useContent` existant)

**Interfaces:**
- Consumes: forme des sections = mêmes clés/structure que `DEFAULTS` dans `ContentContext.jsx` (l.35-64) ; source FR = réponse live `GET /api/content` (sections présentes en base) sinon valeurs de `src/data/content.js`.
- Produits:
  - `export const CONTENT_EN` — `Record<string, object | array>` : **21 sections** : `HERO, FEATURES, SERVICES, PROCESS, WHY_CHOOSE, STATS, STAT_CHECK, SKILL_TAGS, QUOTE, VALUES, MEMBER_BENEFITS, TESTIMONIALS, FAQS, PRICING, COMMISSIONS, PROJECTS, CONTACT_CARDS, DOWNLOADS, TEAM, EXTRA_TEAM, EVENTS`. Règles : tableaux = remplacement complet (même longueur/ordre que le FR) ; objets = champs **texte seuls** (jamais `slides`, jamais de chemins image) ; icônes (`icon`) = mêmes noms que le FR (le resolver d'icônes s'applique après l'overlay).
  - `export function useLocalizedContent(): { content, loading, refresh }` — même signature que `useContent()` ; en `lang === "en"` : pour chaque clé présente dans `CONTENT_EN`, tableau → remplacement, objet → `{ ...content[key], ...CONTENT_EN[key] }` (merge superficiel, conserve les champs images/FR non couverts) ; sinon retour identique à `useContent()`. Réagit au changement de langue (dépend de `lang` → `useLang()`).
- ⚠️ `ContentContext.jsx` est importé par l'admin : `useLocalizedContent` ne doit **pas** remplacer `useContent` (l'admin continue d'utiliser `useContent`).

- [ ] **Step 1: Récupérer la source FR live**

Run:
```powershell
(Invoke-WebRequest "http://localhost/apsi-site/api/content" -UseBasicParsing).Content | Out-File -Encoding utf8 "$env:TEMP\apsi-content-live.json"
```
Expected: JSON avec un objet `content` contenant les sections (features, services, faqs…). Ouvrir le fichier comme référence de traduction ; pour une section absente de l'API, utiliser la valeur de `src/data/content.js`.

- [ ] **Step 2: Écrire `_react_backup/src/data/contentEn.js`**

Traduire les 21 sections (FR du fichier de l'étape 1) en anglais professionnel. Structure identique au FR (mêmes clés, mêmes longueurs de tableaux, mêmes `icon`). `export const CONTENT_EN = { … }`.

- [ ] **Step 3: Ajouter `useLocalizedContent()` dans `ContentContext.jsx`**

Après `useContent` : importer `useLang`, exporter le hook qui appelle `useContent()` puis applique la règle de merge de l'interface (tableau → remplacement ; objet → merge superficiel) selon `lang`. Ne modifier ni `ContentProvider` ni `useContent`.

- [ ] **Step 4: Vérifications**

Run: `npm run build:local` (vert) ; grep sur le bundle construit d'au moins 3 traductions de sections différentes, ex. :
```powershell
Select-String -Path "_react_backup\dist\assets\index-*.js" -Pattern "Why join APSI-CG" -List   # member_benefits (si présent en FR live)
Select-String -Path "_react_backup\dist\assets\index-*.js" -Pattern "Penetration testing" -List # services/features
```
Expected: trouvés ; build vert ; `git diff` de `ContentContext.jsx` ne montre que l'ajout du hook.

- [ ] **Step 5: Commit**

```bash
git add _react_backup/src/data/contentEn.js _react_backup/src/context/ContentContext.jsx
git commit -m "feat(bilingue): overlay CONTENT_EN des 21 sections + hook useLocalizedContent"
```

---

### Task 4: Page d'accueil `Home.jsx`

**Files:**
- Modify: `_react_backup/src/pages/Home.jsx`

**Interfaces:**
- Consumes: `useLocalizedContent()` (Task 3), `useLang()` → `{ lang, t }`, `CONTENT_EN` déjà fourni par le hook (HERO, FEATURES, SERVICES, PROCESS, PROJECTS couverts en Task 3).
- Produits: home 100 % traduite en mode EN ; `t()` groupes réutilisés déjà présents (`common.learnMore`, `hero.member`, `hero.callUs`, `sections.*`).

- [ ] **Step 1: Basculer la page sur `useLocalizedContent`**

Remplacer l'import/`useContent()` par `useLocalizedContent()` (même désctructuration).

- [ ] **Step 2: Traduire les textes en dur (ternaires ou `t()`)**

Inventaire exact à traiter (textes FR visibles) :
- `Stars` aria-label « N étoiles ».
- Héros : fallback `HERO.ctaText || "Devenir membre"` → `pick("Devenir membre", "Become a member")` (ou ternaire) ; « Appelez-nous » → `t("hero.callUs")`.
- Section FEATURES : `tag="Nos commissions"`, le paragraphe « Explorez des approches… », « En savoir plus » → `t("common.learnMore")`.
- Section ABOUT : alt images, tag « Qui sommes-nous ? » → `t("sections.aboutTag")`, titre `L'APSI-CG, une association née d'une conviction`, les 2 paragraphes, « Sa mission : », bouton « En savoir plus ».
- Section PROJECTS : tag « Derniers travaux », titre, « Voir tous les travaux », alt, tag carte, « Voir le projet ».
- Section SERVICES : tag « Nos services », titre, « Voir tous les services », « Besoin de services personnalisés ? », paragraphe, « Contactez-nous », « En savoir plus », aria-labels du toggle (`Masquer/Afficher plus de services`).
- Section PROCESS : tag « Notre engagement », titre, texte, (cards = `CONTENT_EN.PROCESS`).
- Section PARTENAIRES : tag « Nos partenaires », titre, texte.
- Section BLOG : tag « Dernier blog », titre, « Voir toutes les actualités » (cartes = `BLOG_POSTS` FR, inchangé).

Pattern : ternaires `lang === "en" ? "…" : "…"` (page propre) sauf réutilisations déjà dans le dict (`t("sections.*")`, `t("common.learnMore")`, `t("hero.*")`).

- [ ] **Step 3: Build + vérif bundle**

Run: `npm run build:local` ; grep bundle : « Why join »/« Our commissions »/« Browse our latest projects » (ou équivalents EN choisis) **et** les libellés FR d'origine toujours présents.
Expected: 200 sur build, EN + FR dans le bundle.

- [ ] **Step 4: Commit**

```bash
git add _react_backup/src/pages/Home.jsx
git commit -m "feat(bilingue): page accueil traduite en anglais"
```

---

### Task 5: `TrainingDetail.jsx`

**Files:**
- Modify: `_react_backup/src/pages/TrainingDetail.jsx`

**Interfaces:**
- Consumes: `useLang()` ; contenu catalogue = FR assumé (pas de `useLocalizedContent` nécessaire — la page ne rend aucune section de contenu, vérifié : seulement `PageHero` + `trainingCatalog`).
- Produits: UI du détail formation traduite (les titres/programmes de `trainingCatalog` et `FALLBACK_CATALOG` restent FR).

- [ ] **Step 1: Traduire toutes les chaînes UI (ternaires)**

Inventaire : messages d'état (« Catalogue local affiché… », « Le consentement… », « Serveur indisponible… »), crumbs « Formations »/« Introuvable »/« Détail », fallbacks « Détail formation »/« Détail », boutons/labels du formulaire d'inscription, en-têtes de blocs, libellés sidebar (`profile: "Professionnel"` et siblings), tout texte visible entre guillemets contenant du français.

- [ ] **Step 2: Build + grep bundle**

Run: `npm run build:local` ; vérifier 2 chaînes EN nouvelles dans le bundle + conservation des FR.

- [ ] **Step 3: Commit**

```bash
git add _react_backup/src/pages/TrainingDetail.jsx
git commit -m "feat(bilingue): page detail formation traduite"
```

---

### Task 6: Pages légales `MentionsLegales.jsx` + `Cookies.jsx`

**Files:**
- Modify: `_react_backup/src/pages/MentionsLegales.jsx`
- Modify: `_react_backup/src/pages/Cookies.jsx`

**Interfaces:**
- Consumes: `useLang()` ; `CONTACT_CARDS`/`COMPANY` via `useContent()` (valeurs = noms/adresses : **non traduites**, restent telles quelles) ; `CONTACT_CARDS` couvert par `CONTENT_EN` en Task 3 pour les libellés.
- Produits: 2 pages légales traduites.

- [ ] **Step 1: Traduire `MentionsLegales.jsx`**

Tout texte visible : lead, titres de sections (`Éditeur du site`…), libellés de table (`Raison sociale`, `Forme juridique`…), paragraphes. Valeurs `COMPANY.*` = chaînes inchangées. Pattern : ternaires par bloc de paragraphe/titre (pas de ternaire mot-à-mot).

- [ ] **Step 2: Traduire `Cookies.jsx`**

- Titre/crumbs/lead + tous les blocs de la page.
- Table `COOKIES` (définie en dur, l.5-31) : traduire `purpose` et `type` (« Nécessaire »/« Analyse »/« Marketing »…) dans les deux langues ; `name`/`provider`/`duration` inchangés.
- Le composant `CookieConsent` intégré est déjà traduit (Task 2).

- [ ] **Step 3: Build + grep bundle**

Run: `npm run build:local` ; grep : « Legal notice » (ou titre EN choisi) + conservation « Mentions légales » ; « Measure audience »/équivalent EN pour le table cookie.

- [ ] **Step 4: Commit**

```bash
git add _react_backup/src/pages/MentionsLegales.jsx _react_backup/src/pages/Cookies.jsx
git commit -m "feat(bilingue): pages mentions legales et cookies traduites"
```

---

### Task 7: `PolitiqueConfidentialite.jsx` (≈38 Ko)

**Files:**
- Modify: `_react_backup/src/pages/PolitiqueConfidentialite.jsx`

**Interfaces:**
- Consumes: `useLang()` ; `COMPANY`/`CONTACT_CARDS` (valeurs non traduites).
- Produits: page RGPD entièrement traduite en mode EN.

- [ ] **Step 1: Traduire la page par blocs**

~600 lignes. Méthode imposée : **ternaire par bloc** (`{lang === "en" ? <>…</> : <>…</>}` autour de chaque `section`/`h2`+paragraphes) pour garder le JSX lisible — pas de `pick()` par phrase. Traiter dans l'ordre du fichier : lead, sommaire, tous les `h2`/`h3`, tableaux (libellés `th` traduits, valeurs `COMPANY` non), listes, notes. Le titre hero : `title={lang==="en"?<>…</>:<>…</>}`.

- [ ] **Step 2: Vérification d'exhaustivité**

Run (dans le fichier) : lister les strings FR restantes non couvertes :
```powershell
Select-String -Path "_react_backup\src\pages\PolitiqueConfidentialite.jsx" -Pattern '"[^"]*[àâçéèêëîïôûùüÿœÆæ]{1,}[^"]*"|>[^<]*[àâçéèêëîïôûùüÿœ]{1,}[^<]*<' | Measure-Object
```
Expected: chaque occurrence est dans une branche FR **ou** est une valeur `COMPANY`/attribut technique — le builder relit la liste et couvre les vrais oublis.

- [ ] **Step 3: Build + grep bundle**

Run: `npm run build:local` ; grep bundle : « data controller »/« responsible for processing » (ou équivalents EN) + « responsable du traitement » (FR) toujours présents.

- [ ] **Step 4: Commit**

```bash
git add _react_backup/src/pages/PolitiqueConfidentialite.jsx
git commit -m "feat(bilingue): politique de confidentialite traduite"
```

---

### Task 8: Audit — pages déjà traduites sur `useLocalizedContent` + clés `t()` complètes

**Files:**
- Modify: pages publiques qui consomment du contenu (liste Step 1) : import `useContent` → `useLocalizedContent`
- Modify: `_react_backup/src/context/LangContext.jsx` si une clé `t()` manque
- Modify: `_react_backup/src/data/contentEn.js` si une section rendue manque de l'overlay

**Interfaces:**
- Consumes: tout ce que les tâches 2-7 ont produit.
- Produits: **0 section FR fuit en mode EN** côté sections de contenu ; **0 `t()` sans clé** ; admin intact.

- [ ] **Step 1: Basculer les pages publiques restantes sur `useLocalizedContent`**

Pages qui désctructurent `content:` (grep) et qui sont publiques : `About, Actualites, Blog, BlogPost, Commissions, Contact, Evenements, FAQ, Formations, MentionsLegales, PolitiqueConfidentialite, Pricing, Projects, Services, Team, Telechargements` (Home déjà fait en T4, Cookies n'utilise pas `useContent`). Remplacer uniquement l'import + l'appel ; **ne pas** toucher aux pages/components `src/admin/`.
Vérif: `Select-String -Path "_react_backup\src\admin\*.jsx" -Pattern "useLocalizedContent"` → 0.

- [ ] **Step 2: Croisement sections rendues ↔ `CONTENT_EN`**

Lister les sections désctructurées par les pages publiques (grep `content:`) et comparer aux 21 clés de `CONTENT_EN`.
Expected: toute section rendue (hors exclus : `BLOG_POSTS, BRANDS, IMAGES, COMPANY, NAV_LINKS`) a une clé EN → sinon la traduire et l'ajouter à `contentEn.js`.

- [ ] **Step 3: Audit `t()` sans clé**

Run: lister toutes les clés appelées :
```powershell
Select-String -Path "_react_backup\src\*.jsx","_react_backup\src\components\*.jsx","_react_backup\src\pages\*.jsx" -Pattern 't\("([a-zA-Z0-9_.]+)"\)' -AllMatches |
  ForEach-Object { $_.Matches } | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
```
Comparer à `LangContext.jsx` (chemin complet `group.key`, y compris `cats.*`) : toute clé absente est ajoutée aux dicts `fr` et `en`.
Expected: 0 clé orpheline (piège connu : `lang.label`).

- [ ] **Step 4: Build + commit**

```powershell
npm run build:local   # vert
```
```bash
git add _react_backup/src/pages _react_backup/src/context/ContentContext.jsx _react_backup/src/context/LangContext.jsx _react_backup/src/data/contentEn.js
git status --short    # ne montrer que des pages publiques + fichiers i18n, aucun src/admin
git commit -m "feat(bilingue): pages publiques sur useLocalizedContent + audit cles et sections"
```

---

### Task 9: Build final, smoke HTTP, copie dist, commit final

**Files:**
- Aucune écriture de code ; vérification globale.

**Interfaces:**
- Consomme: toutes les tâches 1-8.

- [ ] **Step 1: Build + copie vers le dist servi par Apache**

```powershell
cd D:\Myserver\htdocs\apsi-site\_react_backup; npm run build:local
Copy-Item -Path "D:\Myserver\htdocs\apsi-site\_react_backup\dist\*" -Destination "D:\Myserver\htdocs\apsi-site\dist\" -Recurse -Force
```
Expected: build vert.

- [ ] **Step 2: Smoke HTTP**

```powershell
$pages = '', 'formations', 'mentions-legales', 'cookies', 'politique-confidentialite', 'a-propos', 'services', 'faq', 'blog', 'contact'
foreach ($p in $pages) { try { $r = Invoke-WebRequest "http://localhost/apsi-site/$p" -UseBasicParsing; "$($r.StatusCode) /$p" } catch { "ERR /$p" } }
$r = Invoke-WebRequest "http://localhost/apsi-site/" -UseBasicParsing
($r.Content -match '/apsi-site/assets/index-[A-Za-z0-9_-]+\.js')
```
Expected: 10× 200 (fallback SPA) ; `True` (base `/apsi-site/` servie) ; le hash JS de `dist/index.html` racine == celui de `_react_backup/dist/index.html` (grep croisé, Review Focus 5).

- [ ] **Step 3: Vérifications finales de contenu**

```powershell
$js = Get-ChildItem "D:\Myserver\htdocs\apsi-site\dist\assets\index-*.js" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
Select-String -Path $js.FullName -Pattern "Become a member|Manage your cookie choices|Legal notice|privacy policy" -List   # EN présent
Select-String -Path $js.FullName -Pattern "Devenir membre|Gestion de vos choix" -List                                    # FR présent (repli)
Select-String -Path "D:\Myserver\htdocs\apsi-site\_react_backup\src\pages\*.jsx","D:\Myserver\htdocs\apsi-site\_react_backup\src\components\*.jsx" -Pattern 't\("([a-zA-Z0-9_.]+)"\)' -AllMatches | ForEach-Object { $_.Matches } | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique | Out-File "$env:TEMP\tkeys.txt"
# comparer tkeys.txt aux clés de LangContext.jsx → 0 orpheline
```
Expected: EN + FR dans le bundle ; 0 clé orpheline.

- [ ] **Step 4: Commit final (si diff restant) + rapport**

```bash
git status --short    # normalement propre après T8 ; si écart, stager les seuls fichiers i18n concernés
```
Rapport au user : fichiers traduits, sections couvertes, contenu laissé FR (blog/formations/événements/admin), build/copie effectués.

## Ordre d'exécution et dépendances

T1 → T2 (indépendant) → T3 (indépendant) → T4 (dépend T3) → T5, T6, T7 (indépendants entre eux, après T2 pour `useLang`) → T8 (après T3-T7 : audit global) → T9 (dernier).
