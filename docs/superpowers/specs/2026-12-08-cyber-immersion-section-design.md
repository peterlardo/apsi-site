# Rubrique « Cyber Immersion » sur la page d'accueil — design (court)

Date : 2026-12-08
Approche retenue : A (carte vedette + grille de cartes), validée par l'utilisateur.

## Intent et pourquoi

La page d'accueil d'apsi-site ne présente pas les événements cyber de l'APSI.
L'utilisateur veut une rubrique « Cyber Immersion » sur la home, en cartes,
comme le bloc `#evenements` de https://apsi.ci, dans le design actuel du site.
Le contenu sera affiné plus tard depuis l'admin : les dates sont provisoires.

## Objectifs

- Une section visuelle sur la home, après « Notre engagement / Our commitment »,
  avant « Nos partenaires ».
- Une carte vedette « Cyber Immersion 2027 » (date, lieu, description, points
  clés, boutons) + 4 cartes d'événements récurrents.
- Bilingue FR/EN comme le reste du site.
- Aucun nouveau style : palette, typo, rayons, ombres et composants existants.

## Non-objectifs

- Pas d'édition réelle depuis l'admin maintenant (données statiques préparées
  pour l'être plus tard).
- Pas de nouvelle page, pas de nouvelle image, pas de dépendance.

## Contraintes

- Source réelle : `_react_backup/` (git). Build : `npm run build:local` depuis
  `_react_backup/`, puis copie de `_react_backup/dist/*` vers `dist/` racine
  (Apache sert `/apsi-site` depuis `dist/`). Jamais `npm run build`.
- Ne rien committer sans demande explicite.
- Réutiliser `SectionHead`, `Reveal`, `Btn` (Home.jsx) et les tokens CSS.

## Approches considérées

1. **A — carte vedette + grille de 4 cartes (retenue)** : hiérarchie proche de
   la référence, composants existants, lisible sur POS comme sur desktop.
2. B — grille de 5 cartes égales : plus simple, événement phare noyé.
3. C — carrousel : cohérent avec « Commissions » mais masque des événements.

## Design retenu

### Emplacement

`src/pages/Home.jsx`, entre la section PROCESS (« Notre engagement ») et la
section PARTENAIRES.

### Structure

- `SectionHead row` : tag « Cyber Immersion », titre « Nos rendez-vous
  <strong>cyber</strong> » (EN : « Our <strong>cyber</strong> events »),
  action `Btn btn--outline small` « Tous les événements » → `/evenements`.
- **Carte vedette** pleine largeur `.event-feature` (grille 2 colonnes,
  empilée < 980 px) :
  - colonne gauche : badge date (jour + mois, lime sur teal), catégorie,
    titre, description, liste de 4 puces `Check`, deux boutons
    (`btn--teal` « Participer » → `/contact`, `btn--outline` « En savoir
    plus » → `/evenements`) ;
  - colonne droite : panneau teal (`--teal-900`) avec « CYBER IMMERSION »
    en accent lime et filets, purement CSS, sans image.
- **Grille** `.events-grid` : 4 cartes `.event-card` reprenant le langage de
  `.feature-card` (fond blanc, bord `--border`, rayon `--radius`, survol
  surélevé) avec icône, catégorie, titre, méta date/lieu (`Calendar`,
  `MapPin`), texte.

### Données

Nouveaux exports dans `src/data/content.js` :

- `CYBER_FEATURED` : `{ icon, category, title, day, month, dateLabel, place,
  text, points[], primary{label,to}, secondary{label,to} }`.
- `CYBER_EVENTS` : 4 entrées `{ icon, category, title, date, place, text }`.

Overlay EN correspondant dans `src/data/contentEn.js` (`CYBER_FEATURED`,
`CYBER_EVENTS`, icônes en chaînes résolues par `getIcon`).

`ContentContext.jsx` : ajout aux `DEFAULTS` et à `SECTION_TO_KEY`
(`cyber_featured` → `CYBER_FEATURED`, `cyber_events` → `CYBER_EVENTS`) afin
que le contenu puisse venir de l'API admin plus tard, avec repli statique.

### Contenu provisoire (dates choisies, à éditer plus tard)

- Vedette : **Cyber Immersion 2027**, jeudi 25 février 2027, Brazzaville.
  Points : ateliers pratiques, Cyber Crisis Arena, panel Cyber Experts Arena,
  participation gratuite sur candidature.
- Cartes : Rencontres mensuelles (1er jeudi du mois, Brazzaville), Capture The
  Flag (deux fois par an, en ligne), Conférence annuelle APSI-CG (chaque
  année, Brazzaville), Ateliers de sensibilisation (toute l'année,
  entreprises & écoles).

### CSS (global.css, tokens existants)

`.event-feature`, `.event-feature__body`, `.event-feature__date`,
`.event-feature__panel`, `.events-grid`, `.event-card` (+ styles méta).
Responsive : 4 → 2 → 1 colonnes, vedette empilée sous 980 px.

## Fichiers touchés

- `_react_backup/src/pages/Home.jsx`
- `_react_backup/src/styles/global.css`
- `_react_backup/src/data/content.js`
- `_react_backup/src/data/contentEn.js`
- `_react_backup/src/context/ContentContext.jsx`

## Vérification

- `npm run build:local` vert dans `_react_backup/`.
- Copie du build vers `dist/` racine ; `http://localhost/apsi-site/` → 200 et
  bundle référencé existant.
- Grep du bundle : « Cyber Immersion 2027 » (FR) et « Our cyber events » (EN).
- Contrôle visuel : section bien placée après « Notre engagement », cartes
  alignées, FR/EN cohérents.
