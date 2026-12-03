import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Braces,
  FilePenLine,
  Image as ImageIcon,
  List,
  ListOrdered,
  Loader2,
  RefreshCw,
  Search,
  ArrowRight,
} from "lucide-react";
import { getContentAdmin } from "../lib/api";
import { getSchema, SECTION_LABELS } from "./schemas";

const kindIcon = {
  object: Braces,
  list: List,
  strings: ListOrdered,
  keyvalues: ImageIcon,
};

const kindLabel = {
  object: "Objet",
  list: "Liste",
  grid: "Grille",
  strings: "Textes",
  keyvalues: "Images",
};

const kindColor = {
  object: { bg: "#eff6ff", fg: "#2563eb" },
  list: { bg: "#f0fdf4", fg: "#16a34a" },
  grid: { bg: "#fef3c7", fg: "#d97706" },
  strings: { bg: "#fefce8", fg: "#ca8a04" },
  keyvalues: { bg: "#fdf2f8", fg: "#db2777" },
};

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function Contenu() {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await getContentAdmin();
      const dbSections = res.sections || [];
      const dbNames = new Set(dbSections.map((s) => s.name));
      const missing = Object.keys(SECTION_LABELS)
        .filter((n) => !dbNames.has(n))
        .map((n) => ({ name: n, items: 0, updated_at: null }));
      setSections([...dbSections, ...missing]);
    } catch (err) {
      setError(err.message || "Impossible de charger le contenu");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = sections.filter((s) => {
    const label = (getSchema(s.name)?.label || s.name).toLowerCase();
    return label.includes(query.toLowerCase()) || s.name.includes(query.toLowerCase());
  });

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h2>Contenu du site</h2>
          <p>Toutes les données affichées sur les pages publiques, enregistrées dans MySQL.</p>
        </div>
        <div className="admin-page-actions">
          <button className="admin-btn admin-btn--ghost" onClick={load} disabled={loading}>
            <RefreshCw size={15} className={loading ? "spin" : ""} /> Actualiser
          </button>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert--error">{error}</div>}

      <div className="admin-field" style={{ marginBottom: 22 }}>
        <div style={{ position: "relative" }}>
          <Search
            size={17}
            style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--ta-gray-400)" }}
          />
          <input
            className="admin-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une section…"
            style={{ paddingLeft: 42, height: 44, borderRadius: 12, fontSize: "0.9rem" }}
          />
        </div>
      </div>

      {loading ? (
        <div className="admin-empty">
          <Loader2 className="spin" size={20} /> Chargement des sections…
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty">Aucune section trouvée.</div>
      ) : (
        <div className="contenu-grid">
          {filtered.map((s) => {
            const schema = getSchema(s.name);
            const kind = schema?.kind || "object";
            const KindIcon = kindIcon[kind] || Braces;
            const colors = kindColor[kind] || kindColor.object;
            return (
              <Link key={s.id} to={`/admin/contenu/${s.name}`} className="contenu-card">
                <div className="contenu-card-top">
                  <div className="contenu-card-icon" style={{ background: colors.bg, color: colors.fg }}>
                    <KindIcon size={22} />
                  </div>
                  <span className="contenu-card-badge" style={{ background: colors.bg, color: colors.fg }}>
                    {kindLabel[kind]}
                  </span>
                </div>
                <div className="contenu-card-body">
                  <h4>{schema?.label || s.name}</h4>
                  <p className="contenu-card-slug">{s.name}</p>
                </div>
                <div className="contenu-card-footer">
                  <div className="contenu-card-stats">
                    <span className="contenu-card-count">{s.items}</span>
                    <span className="contenu-card-count-label">éléments</span>
                  </div>
                  <span className="contenu-card-date">{formatDate(s.updated_at)}</span>
                </div>
                <div className="contenu-card-action">
                  <span>Éditer</span>
                  <ArrowRight size={15} />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
