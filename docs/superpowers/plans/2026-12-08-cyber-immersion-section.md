# Rubrique « Cyber Immersion » (accueil) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter sur la home d'apsi-site une section « Cyber Immersion » (carte vedette + 4 cartes), bilingue FR/EN, dans le design existant.

**Architecture:** Données statiques prêtes pour l'API admin (`CYBER_FEATURED` / `CYBER_EVENTS` dans `content.js` + overlay `contentEn.js`, enregistrées dans `ContentContext`), styles dédiés en CSS réutilisant les tokens, section React insérée dans `Home.jsx` entre PROCESS et PARTENAIRES.

**Tech Stack:** React 19 + Vite 7 (mode `xampp`, base `/apsi-site/`), CSS global maison, lucide-react.

**Spec:** `docs/superpowers/specs/2026-12-08-cyber-immersion-section-design.md`

## Global Constraints

- Design existant uniquement : tokens `--teal-*`, `--lime-400`, `--cream`, `--border`, `--radius(-lg)`, `--shadow-*`, polices existantes. Aucune nouvelle police/couleur.
- Build : `npm run build:local` **dans `_react_backup/`**, puis copie de `_react_backup/dist/*` vers `D:\Myserver\htdocs\apsi-site\dist\`. JAMAIS `npm run build` en local (base `/` casserait le site).
- Ne pas committer (consigne utilisateur).
- Bilingue : tout texte nouveau passe par `pick(fr, en)` (Home) ou par l'overlay `CONTENT_EN` (données).
- Fichiers UTF-8 ; accents corrects.

## Review Focus

1. Mode EN : une clé absente de `CONTENT_EN` laisserait du français → test de grep EN (Task 1).
2. Icônes EN en chaînes : un nom absent de `lib/icons.js` donne `null` (icône vide) → vérifier le mapping (Task 1).
3. Petits écrans (< 640 px) : grille 4 colonnes qui déborde → media queries (Task 2).
4. Contenu API sans sections `cyber_*` : doit retomber sur les données statiques via `DEFAULTS` (Task 1).
5. Liens `/evenements` et `/contact` valides et présents dans les routes (Task 3).

---

### Task 1: Données CYBER_FEATURED / CYBER_EVENTS + enregistrement contexte

**Files:**
- Modify: `_react_backup/src/data/content.js` (après l'export `EVENTS`)
- Modify: `_react_backup/src/data/contentEn.js` (après `EVENTS`)
- Modify: `_react_backup/src/context/ContentContext.jsx` (imports, `DEFAULTS`, `SECTION_TO_KEY`)

**Interfaces:**
- Consumes: icônes déjà importées dans `content.js` (`ShieldCheck, Users, Trophy, CalendarDays, MapPin`) ; `CONTENT_EN` (overlay).
- Produces (consommé par Task 3) :
  - `CYBER_FEATURED = { icon, year, category, title, day, month, dateLabel, place, text, points: string[], primary: { label, to }, secondary: { label, to } }`
  - `CYBER_EVENTS: { icon, category, title, date, place, text }[]` (4 entrées)
  - `useLocalizedContent().content.CYBER_FEATURED` / `.CYBER_EVENTS` disponibles en FR et EN.

- [ ] **Step 1: Ajouter les exports dans `content.js`** (après `EVENTS`)

```js
export const CYBER_FEATURED = {
  icon: ShieldCheck,
  year: "2027",
  category: "Événement phare",
  title: "Cyber Immersion 2027",
  day: "25",
  month: "Février",
  dateLabel: "Jeudi 25 février 2027 · 08h00 – 18h00",
  place: "Brazzaville, Congo",
  text: "Une journée pour comprendre, contrer et gouverner les risques cyber, y compris ceux liés à l'IA.",
  points: [
    "Ateliers pratiques",
    "Cyber Crisis Arena",
    "Panel Cyber Experts Arena",
    "Participation gratuite sur candidature",
  ],
  primary: { label: "Participer", to: "/contact" },
  secondary: { label: "En savoir plus", to: "/evenements" },
};

export const CYBER_EVENTS = [
  { icon: Users, category: "Rencontres", title: "Rencontres mensuelles", date: "Chaque 1er jeudi du mois", place: "Brazzaville", text: "Échanges entre professionnels de la sécurité de l'information, retours d'expérience et veille collective." },
  { icon: Trophy, category: "Compétition", title: "Capture The Flag (CTF)", date: "Deux fois par an", place: "En ligne", text: "Compétitions pratiques de cybersécurité ouvertes aux étudiants et aux professionnels." },
  { icon: CalendarDays, category: "Conférence", title: "Conférence annuelle APSI-CG", date: "Chaque année", place: "Brazzaville", text: "Conférences, panels et ateliers avec des experts nationaux et internationaux." },
  { icon: MapPin, category: "Sensibilisation", title: "Ateliers de sensibilisation", date: "Tout au long de l'année", place: "Entreprises & écoles", text: "Campagnes de sensibilisation aux risques numériques pour les organisations et le grand public." },
];
```

- [ ] **Step 2: Ajouter l'overlay EN dans `contentEn.js`** (après `EVENTS`)

Même structures, icônes en chaînes (`"ShieldCheck"`, `"Users"`, `"Trophy"`, `"CalendarDays"`, `"MapPin"`), textes :

```js
CYBER_FEATURED: {
  icon: "ShieldCheck", year: "2027", category: "Flagship event",
  title: "Cyber Immersion 2027", day: "25", month: "February",
  dateLabel: "Thursday, February 25, 2027 · 8:00 am – 6:00 pm",
  place: "Brazzaville, Congo",
  text: "A full day to understand, counter and govern cyber risks, including those linked to AI.",
  points: ["Hands-on workshops", "Cyber Crisis Arena", "Cyber Experts Arena panel", "Free entry, application required"],
  primary: { label: "Join us", to: "/contact" },
  secondary: { label: "Learn more", to: "/evenements" },
},
CYBER_EVENTS: [
  { icon: "Users", category: "Meetups", title: "Monthly meetups", date: "First Thursday of every month", place: "Brazzaville", text: "Exchange between information security professionals, lessons learned and collective threat watch." },
  { icon: "Trophy", category: "Competition", title: "Capture The Flag (CTF)", date: "Twice a year", place: "Online", text: "Hands-on cybersecurity competitions open to students and professionals." },
  { icon: "CalendarDays", category: "Conference", title: "APSI-CG Annual Conference", date: "Every year", place: "Brazzaville", text: "Conferences, panels and workshops with national and international experts." },
  { icon: "MapPin", category: "Awareness", title: "Awareness workshops", date: "Year-round", place: "Companies & schools", text: "Digital risk awareness campaigns for organizations and the general public." },
],
```

- [ ] **Step 3: Enregistrer dans `ContentContext.jsx`**

Ajouter `CYBER_FEATURED, CYBER_EVENTS` à l'import depuis `../data/content`, aux `DEFAULTS`, et au `SECTION_TO_KEY` :
`cyber_featured: "CYBER_FEATURED"`, `cyber_events: "CYBER_EVENTS"`.

- [ ] **Step 4: Vérifier (build + contenu)**

Dans `_react_backup/` : `npm run build:local` → vert. Puis :
```powershell
Select-String -Path "D:\Myserver\htdocs\apsi-site\_react_backup\dist\assets\index-*.js" -Pattern "Cyber Immersion 2027","Cyber Experts Arena panel" -List
Select-String -Path "D:\Myserver\htdocs\apsi-site\_react_backup\src\lib\icons.js" -Pattern "ShieldCheck","Users","Trophy","CalendarDays","MapPin" -List
```
Expected : les deux chaînes FR et EN présentes ; aucun "Cannot find" dans le build ; les 5 noms d'icônes EN existent dans `icons.js` (sinon icône nulle).

---

### Task 2: Styles de la section (design existant)

**Files:**
- Modify: `_react_backup/src/styles/global.css` (nouveau bloc après les styles `.process-*`, ~l.432)

**Interfaces:**
- Produces (consommé par Task 3) : classes `.event-feature`, `.event-feature__body`, `.event-feature__date`, `.event-feature__category`, `.event-feature__meta`, `.event-feature__points`, `.event-feature__actions`, `.event-feature__panel`, `.events-grid`, `.event-card`, `.event-card__icon`, `.event-card__category`, `.event-card__meta`.

- [ ] **Step 1: Ajouter le bloc CSS**

```css
/* ===== CYBER IMMERSION ===== */
.event-feature {
  display: grid; grid-template-columns: 1.25fr 0.75fr;
  background: var(--white); border: 1px solid var(--border);
  border-radius: var(--radius-lg); overflow: hidden;
}
.event-feature__body { padding: 44px; display: flex; flex-direction: column; align-items: flex-start; gap: 14px; }
.event-feature__date {
  display: inline-flex; flex-direction: column; align-items: center;
  background: var(--lime-400); color: var(--teal-900);
  border-radius: 14px; padding: 8px 16px; line-height: 1;
}
.event-feature__date b { font-size: 30px; font-weight: 800; }
.event-feature__date span { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; }
.event-feature__category, .event-card__category {
  font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em;
  color: var(--teal-600); font-weight: 600;
}
.event-feature__body h3 { font-family: var(--font-display); font-size: clamp(26px, 3vw, 38px); letter-spacing: -0.03em; }
.event-feature__meta, .event-card__meta {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
  color: var(--text-light); font-size: 14px;
}
.event-feature__meta svg, .event-card__meta svg { color: var(--teal-600); flex: none; }
.event-feature__points { display: grid; gap: 8px; margin: 4px 0 8px; }
.event-feature__points li { display: flex; align-items: center; gap: 8px; font-size: 14.5px; color: var(--text); }
.event-feature__points svg { color: var(--teal-600); flex: none; }
.event-feature__actions { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 4px; }
.event-feature__panel {
  background: var(--teal-900); color: var(--lime-400);
  display: flex; flex-direction: column; justify-content: center; align-items: center;
  gap: 4px; padding: 40px 24px; text-align: center;
  font-family: var(--font-display); font-weight: 800;
  font-size: clamp(24px, 2.6vw, 34px); letter-spacing: 0.06em;
}
.event-feature__panel small { font-family: var(--font-mono); font-size: 13px; letter-spacing: 0.3em; color: var(--white); opacity: 0.75; }
.events-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; margin-top: 24px; }
.event-card {
  height: 100%; display: flex; flex-direction: column; gap: 8px;
  background: var(--white); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 24px; transition: all 0.35s;
}
.event-card:hover { transform: translateY(-6px); box-shadow: var(--shadow-md); border-color: transparent; }
.event-card__icon {
  width: 46px; height: 46px; border-radius: 12px; display: grid; place-items: center;
  background: var(--lime-weak); color: var(--teal-900); margin-bottom: 4px;
}
.event-card h3 { font-size: 18px; }
.event-card p { font-size: 14px; color: var(--text); }
@media (max-width: 1100px) { .events-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 980px) { .event-feature { grid-template-columns: 1fr; } .event-feature__panel { padding: 28px 24px; } }
@media (max-width: 640px) { .event-feature__body { padding: 28px 22px; } .events-grid { grid-template-columns: 1fr; } }
```

- [ ] **Step 2: Vérifier**

`npm run build:local` vert, puis :
```powershell
Select-String -Path "D:\Myserver\htdocs\apsi-site\_react_backup\dist\assets\index-*.css" -Pattern "event-feature__panel","events-grid" -List
```
Expected : classes présentes dans le CSS construit.

---

### Task 3: Section dans `Home.jsx`

**Files:**
- Modify: `_react_backup/src/pages/Home.jsx` (imports ; destructure l.62-65 ; nouvelle section entre l.309 `</section>` PROCESS et l.311 `{/* ===== PARTENAIRES ===== */}`)

**Interfaces:**
- Consumes: `CYBER_FEATURED`, `CYBER_EVENTS` (Task 1), classes CSS (Task 2), `SectionHead` (`row`, `tag`, `title`, `action`), `Reveal`, `Btn`, `Check` (déjà importé), `pick`/`lang`.
- Produces: section `<section className="section section--cyber">` rendue sur `/`.

- [ ] **Step 1: Imports et destructure**

Ajouter `Calendar, MapPin` à l'import lucide (les autres existent déjà) ; ajouter `CYBER_FEATURED, CYBER_EVENTS` au destructure `useLocalizedContent()`.

- [ ] **Step 2: Insérer la section** entre PROCESS et PARTENAIRES

```jsx
{/* ===== CYBER IMMERSION ===== */}
<section className="section section--cyber">
  <div className="container">
    <SectionHead
      row
      tag={pick("Cyber Immersion", "Cyber Immersion")}
      title={lang === "en" ? <>Our <strong>cyber</strong> events</> : <>Nos rendez-vous <strong>cyber</strong></>}
      action={<Btn to="/evenements" className="btn--outline" small>{pick("Tous les événements", "All events")}</Btn>}
    />
    <Reveal>
      <article className="event-feature">
        <div className="event-feature__body">
          <span className="event-feature__date"><b>{CYBER_FEATURED.day}</b><span>{CYBER_FEATURED.month}</span></span>
          <span className="event-feature__category">{CYBER_FEATURED.category}</span>
          <h3>{CYBER_FEATURED.title}</h3>
          <p className="event-feature__meta"><Calendar size={15} /> {CYBER_FEATURED.dateLabel} <MapPin size={15} /> {CYBER_FEATURED.place}</p>
          <p>{CYBER_FEATURED.text}</p>
          <ul className="event-feature__points">
            {CYBER_FEATURED.points.map((pt, i) => (<li key={i}><Check size={15} /> {pt}</li>))}
          </ul>
          <div className="event-feature__actions">
            <Btn to={CYBER_FEATURED.primary.to} className="btn--teal">{CYBER_FEATURED.primary.label}</Btn>
            <Btn to={CYBER_FEATURED.secondary.to} className="btn--outline">{CYBER_FEATURED.secondary.label}</Btn>
          </div>
        </div>
        <div className="event-feature__panel" aria-hidden="true">
          <span>CYBER</span><span>IMMERSION</span><small>{CYBER_FEATURED.year}</small>
        </div>
      </article>
    </Reveal>
    <div className="events-grid">
      {CYBER_EVENTS.map((e, i) => (
        <Reveal key={i} delay={i * 90}>
          <article className="event-card">
            <span className="event-card__icon"><e.icon size={22} strokeWidth={1.8} /></span>
            <span className="event-card__category">{e.category}</span>
            <h3>{e.title}</h3>
            <p className="event-card__meta"><Calendar size={14} /> {e.date}</p>
            <p className="event-card__meta"><MapPin size={14} /> {e.place}</p>
            <p>{e.text}</p>
          </article>
        </Reveal>
      ))}
    </div>
  </div>
</section>
```

- [ ] **Step 3: Vérifier (build + chaînes + routes)**

`npm run build:local` vert, puis :
```powershell
Select-String -Path "D:\Myserver\htdocs\apsi-site\_react_backup\dist\assets\index-*.js" -Pattern "Nos rendez-vous","Our cyber events","Tous les événements","Cyber Immersion 2027" -List
```
Expected : 4 chaînes présentes. Confirmer que les routes `evenements` et `contact` existent (`src/App.jsx` : `path="evenements"` ; lien contact présent ailleurs sur la home).

---

### Task 4: Build final, copie vers `dist/`, smoke HTTP

**Files:**
- Modify: `D:\Myserver\htdocs\apsi-site\dist\` (copie du build)

- [ ] **Step 1: Build final** dans `_react_backup/` : `npm run build:local` → vert.

- [ ] **Step 2: Copier vers le dist servi**

```powershell
Copy-Item -Path "D:\Myserver\htdocs\apsi-site\_react_backup\dist\*" -Destination "D:\Myserver\htdocs\apsi-site\dist\" -Recurse -Force
```

- [ ] **Step 3: Smoke HTTP**

```powershell
$r = Invoke-WebRequest "http://localhost/apsi-site/" -UseBasicParsing
$r.StatusCode
$html = $r.Content
$js = [regex]::Match($html, 'assets/index-[^"]+\.js').Value
$css = [regex]::Match($html, 'assets/index-[^"]+\.css').Value
(Invoke-WebRequest ("http://localhost/apsi-site/" + $js) -UseBasicParsing).StatusCode
(Invoke-WebRequest ("http://localhost/apsi-site/" + $css) -UseBasicParsing).StatusCode
```
Expected : 200, 200, 200 ; le hash JS/CSS de `dist/index.html` racine identique à celui de `_react_backup/dist/index.html`.

- [ ] **Step 4: Contrôle visuel**

Ouvrir `http://localhost/apsi-site/` : section « Nos rendez-vous cyber » visible juste après « Notre engagement », carte vedette + 4 cartes alignées, basculer EN → « Our cyber events », dates en anglais. Signaler au user (pas de commit).
