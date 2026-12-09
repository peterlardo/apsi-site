// Catalogues de statuts, confidentialité et droits de l'espace membre.
// Source unique : le serveur décide, le front ne fait qu'afficher.

export const CATEGORY_DEFAULTS = {
  nouveau: {
    label: "Nouveau membre",
    level: 1,
    confidentiality: "public",
    description: "Adhésion de base à l'association et accès aux ressources publiques.",
  },
  commission: {
    label: "Membre d'une commission",
    level: 2,
    confidentiality: "interne",
    description: "Participation aux travaux d'une commission et accès aux documents internes.",
  },
  bureau: {
    label: "Bureau exécutif",
    level: 4,
    confidentiality: "confidentiel",
    description: "Accès à la gouvernance, aux finances et aux documents confidentiels.",
  },
};

export const CONFIDENTIALITY = {
  public: { label: "Public", rank: 0, tone: "gray" },
  interne: { label: "Interne", rank: 1, tone: "green" },
  restreint: { label: "Restreint", rank: 2, tone: "lime" },
  confidentiel: { label: "Confidentiel", rank: 3, tone: "red" },
};

export const FEATURES = [
  { key: "profil", label: "Profil et carte de membre", minLevel: 1, group: "Compte" },
  { key: "annuaire", label: "Annuaire des membres", minLevel: 1, group: "Réseau" },
  { key: "ressources", label: "Ressources et publications publiques", minLevel: 1, group: "Ressources" },
  { key: "formations", label: "Inscriptions prioritaires aux formations", minLevel: 2, group: "Activités" },
  { key: "documents-commission", label: "Documents internes de commission", minLevel: 2, group: "Ressources" },
  { key: "reunions", label: "Réunions et événements internes", minLevel: 2, group: "Activités" },
  { key: "projets", label: "Projets et groupes de travail", minLevel: 2, group: "Activités" },
  { key: "documents-restreints", label: "Documents restreints", minLevel: 3, group: "Ressources" },
  { key: "documents-confidentiels", label: "Documents confidentiels et résolutions", minLevel: 4, group: "Ressources" },
  { key: "gouvernance", label: "Gouvernance et votes", minLevel: 4, group: "Institution" },
  { key: "finances", label: "Rapports financiers", minLevel: 4, group: "Institution" },
  { key: "validation", label: "Validation des adhésions", minLevel: 4, group: "Institution" },
];

export const APPLICATION_STATUS = {
  soumise: { label: "Soumise", tone: "lime" },
  en_examen: { label: "En cours d'examen", tone: "lime" },
  validee: { label: "Validée", tone: "green" },
  rejetee: { label: "Rejetée", tone: "red" },
};

export const APPLICANT_CATEGORIES = ["nouveau", "commission", "bureau"];

export function categoryLabel(category) {
  return CATEGORY_DEFAULTS[category]?.label || "Nouveau membre";
}

export function confidentialityLabel(value) {
  return CONFIDENTIALITY[value]?.label || "Public";
}

export function defaultAccessLevel(category) {
  return CATEGORY_DEFAULTS[category]?.level ?? 1;
}

export function defaultConfidentiality(category) {
  return CATEGORY_DEFAULTS[category]?.confidentiality || "public";
}

export function clampAccessLevel(value, fallback) {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n)) return fallback ?? 1;
  return Math.min(4, Math.max(1, n));
}

export function sanitizeConfidentiality(value, fallback) {
  return Object.prototype.hasOwnProperty.call(CONFIDENTIALITY, value) ? value : fallback || "public";
}

export function privilegeMap(overrides = []) {
  const map = {};
  for (const row of overrides) {
    map[row.feature_key] = Boolean(row.granted);
  }
  return map;
}

export function effectivePrivileges(accessLevel = 1, overrides = []) {
  const overridesMap = privilegeMap(overrides);
  const result = {};
  for (const feature of FEATURES) {
    const byDefault = accessLevel >= feature.minLevel;
    result[feature.key] = Object.prototype.hasOwnProperty.call(overridesMap, feature.key)
      ? overridesMap[feature.key]
      : byDefault;
  }
  return result;
}

export function canUseFeature(member, overrides, featureKey) {
  if (!member) return false;
  return Boolean(effectivePrivileges(member.access_level || 1, overrides)[featureKey]);
}

export function sanitizeSiteBase(value) {
  const fallback = "https://apsi-cg.pages.dev/";
  if (!value) return fallback;
  try {
    const url = new URL(String(value));
    if (url.protocol !== "http:" && url.protocol !== "https:") return fallback;
    return url.origin + url.pathname.replace(/[^/]*$/, "");
  } catch {
    return fallback;
  }
}

export function makeReference(prefix = "ADH") {
  const now = new Date();
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, "");
  const bytes = new Uint8Array(3);
  globalThis.crypto.getRandomValues(bytes);
  const rand = [...bytes].map((b) => b.toString(36).toUpperCase().padStart(2, "0")).join("").slice(0, 4);
  return `${prefix}-${ymd}-${rand}`;
}

export function makeToken() {
  const bytes = new Uint8Array(32);
  globalThis.crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function makeMemberCode(id, year = new Date().getFullYear()) {
  return `APSI-${year}-${String(id).padStart(4, "0")}`;
}

export function buildVerifyUrl(siteBase, token) {
  const base = sanitizeSiteBase(siteBase);
  return `${base.replace(/\/$/, "")}/confirmer-adhesion?token=${token}`;
}
