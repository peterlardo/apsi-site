import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Check,
  Clock3,
  Download,
  FileText,
  Loader2,
  MailCheck,
  RefreshCw,
  Send,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { adhesionsApi, saveBlobResponse, siteBase } from "../lib/api";

const STATUS_TONE = {
  soumise: "badge--lime",
  en_examen: "badge--blue",
  validee: "badge--green",
  rejetee: "badge--red",
};

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
  } catch {
    return value;
  }
}

function formatSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function privilegesFor(features, level) {
  const map = {};
  for (const feature of features || []) map[feature.key] = Number(level) >= feature.minLevel;
  return map;
}

export default function Adhesions() {
  const [list, setList] = useState({ applications: [], labels: null });
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ status: "", q: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [data, st] = await Promise.all([adhesionsApi.list(filters), adhesionsApi.stats()]);
      setList({ applications: data.applications || [], labels: data.labels });
      setStats(st?.counts || null);
    } catch (err) {
      setError(err.message || "Impossible de charger les demandes.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status]);

  function flash(message) {
    setSuccess(message);
    setTimeout(() => setSuccess(""), 4000);
  }

  async function openDetail(row) {
    setDetailLoading(true);
    setDetail({ row, data: null });
    try {
      const data = await adhesionsApi.get(row.id);
      const app = data.application;
      const cats = data.categories || {};
      const category = cats[app.requested_category] ? app.requested_category : "nouveau";
      const defaults = cats[category] || { level: 1, confidentiality: "public" };
      const level = data.member?.access_level || defaults.level || 1;
      setForm({
        category,
        commission: app.requested_commission || data.member?.commission || "",
        confidentiality: data.member?.confidentiality || defaults.confidentiality || "public",
        access_level: level,
        notes: "",
        privileges: privilegesFor(data.features, level),
      });
      setDetail({ row, data });
    } catch (err) {
      setError(err.message || "Impossible d'ouvrir la demande.");
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  }

  function closeDetail() {
    setDetail(null);
    setForm(null);
    setBusy("");
  }

  function setFormField(name, value) {
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "category") {
        const defaults = detail?.data?.categories?.[value];
        if (defaults) {
          next.confidentiality = defaults.confidentiality;
          next.access_level = defaults.level;
          next.privileges = privilegesFor(detail.data.features, defaults.level);
        }
      }
      if (name === "access_level") {
        next.privileges = privilegesFor(detail?.data?.features, value);
      }
      return next;
    });
  }

  function togglePrivilege(key) {
    setForm((prev) => ({ ...prev, privileges: { ...prev.privileges, [key]: !prev.privileges[key] } }));
  }

  async function runAction(action, extra = {}) {
    if (!detail) return;
    setBusy(action);
    setError("");
    try {
      const payload = { action, site_url: siteBase(), ...extra };
      const result = await adhesionsApi.update(detail.row.id, payload);
      const messages = {
        review: "Demande marquée en cours d'examen.",
        resend: result?.emailSent === false ? "Lien régénéré mais email non envoyé (domaine à vérifier)." : "Nouveau lien de confirmation envoyé.",
        "confirm-email": "Adresse email confirmée manuellement.",
        validate: "Demande validée : le membre peut se connecter.",
        reject: "Demande rejetée.",
      };
      flash(messages[action] || "Action effectuée.");
      await load();
      if (action === "reject") {
        closeDetail();
      } else {
        await openDetail(detail.row);
      }
    } catch (err) {
      setError(err.message || "Action impossible.");
    } finally {
      setBusy("");
    }
  }

  async function removeApplication() {
    if (!detail) return;
    if (!window.confirm(`Supprimer définitivement la demande ${detail.row.reference} ?`)) return;
    setBusy("delete");
    setError("");
    try {
      await adhesionsApi.remove(detail.row.id);
      closeDetail();
      flash("Demande supprimée.");
      await load();
    } catch (err) {
      setError(err.message || "Suppression impossible.");
      setBusy("");
    }
  }

  async function downloadDoc(doc) {
    setBusy(`doc-${doc.id}`);
    try {
      const res = await adhesionsApi.documentBlob(detail.row.id, doc.id);
      await saveBlobResponse(res, doc.file_name);
    } catch (err) {
      setError(err.message || "Téléchargement impossible.");
    } finally {
      setBusy("");
    }
  }

  const counts = stats || {};
  const labels = list.labels || { categories: {}, statuses: {} };
  const app = detail?.data?.application;
  const docs = detail?.data?.documents || [];
  const user = detail?.data?.user;
  const member = detail?.data?.member;

  const featuresByGroup = useMemo(() => {
    const groups = {};
    for (const feature of detail?.data?.features || []) {
      (groups[feature.group] = groups[feature.group] || []).push(feature);
    }
    return groups;
  }, [detail]);

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h2>Adhésions</h2>
          <p>Demandes de membership, confirmation d'email et validation des accès.</p>
        </div>
        <div className="admin-page-actions">
          <button className="admin-btn admin-btn--ghost" onClick={load} disabled={loading}>
            <RefreshCw size={15} className={loading ? "spin" : ""} /> Actualiser
          </button>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert--error">{error}</div>}
      {success && <div className="admin-alert admin-alert--success">{success}</div>}

      <div className="admin-kpis">
        <div className="admin-kpi admin-kpi--brand">
          <div className="admin-kpi-top">
            <div><p className="admin-kpi-label">Demandes au total</p><h4 className="admin-kpi-value">{counts.total ?? 0}</h4></div>
            <span className="admin-kpi-icon"><Send size={22} /></span>
          </div>
        </div>
        <div className="admin-kpi admin-kpi--warning">
          <div className="admin-kpi-top">
            <div><p className="admin-kpi-label">À traiter</p><h4 className="admin-kpi-value">{(counts.soumise ?? 0) + (counts.en_examen ?? 0)}</h4></div>
            <span className="admin-kpi-icon"><Clock3 size={22} /></span>
          </div>
        </div>
        <div className="admin-kpi admin-kpi--success">
          <div className="admin-kpi-top">
            <div><p className="admin-kpi-label">Validées</p><h4 className="admin-kpi-value">{counts.validee ?? 0}</h4></div>
            <span className="admin-kpi-icon"><BadgeCheck size={22} /></span>
          </div>
        </div>
        <div className="admin-kpi admin-kpi--danger">
          <div className="admin-kpi-top">
            <div><p className="admin-kpi-label">Rejetées</p><h4 className="admin-kpi-value">{counts.rejetee ?? 0}</h4></div>
            <span className="admin-kpi-icon"><XCircle size={22} /></span>
          </div>
        </div>
      </div>

      <div className="admin-panel">
        <div className="admin-toolbar">
          <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
            <option value="">Tous les statuts</option>
            <option value="soumise">Soumise</option>
            <option value="en_examen">En cours d'examen</option>
            <option value="validee">Validée</option>
            <option value="rejetee">Rejetée</option>
          </select>
          <input
            type="search"
            placeholder="Référence, nom ou email…"
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && load()}
          />
          <button className="admin-btn admin-btn--soft" onClick={load}>Rechercher</button>
        </div>

        {loading ? (
          <div className="admin-empty"><Loader2 className="spin" size={20} /> Chargement des demandes…</div>
        ) : list.applications.length === 0 ? (
          <div className="admin-empty">Aucune demande d'adhésion.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Candidat</th>
                  <th>Statut demandé</th>
                  <th>Pièces</th>
                  <th>Email</th>
                  <th>Déposée</th>
                  <th>Statut</th>
                  <th className="cell-actions">Action</th>
                </tr>
              </thead>
              <tbody>
                {list.applications.map((row) => (
                  <tr key={row.id}>
                    <td><strong>{row.reference}</strong></td>
                    <td className="cell-title">
                      <span>
                        <strong>{row.first_name} {row.last_name}</strong>
                        <small>{row.email}</small>
                      </span>
                    </td>
                    <td>{labels.categories[row.requested_category] || row.requested_category}</td>
                    <td>{row.documents_count || 0}</td>
                    <td>
                      {row.email_verified ? (
                        <span className="badge badge--green">Confirmé</span>
                      ) : (
                        <span className="badge badge--lime">À confirmer</span>
                      )}
                    </td>
                    <td>{formatDate(row.created_at)}</td>
                    <td><span className={`badge ${STATUS_TONE[row.status] || "badge--blue"}`}>{labels.statuses[row.status] || row.status}</span></td>
                    <td className="cell-actions">
                      <button className="admin-btn admin-btn--soft admin-btn--sm" onClick={() => openDetail(row)}>
                        Ouvrir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detail && (
        <div className="admin-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeDetail()}>
          <div className="admin-modal admin-modal--wide">
            <div className="admin-modal-head">
              <h3>Demande {detail.row.reference}</h3>
              <button className="admin-icon-btn" onClick={closeDetail} title="Fermer"><X size={17} /></button>
            </div>

            {detailLoading || !app ? (
              <div className="admin-empty"><Loader2 className="spin" size={20} /> Chargement…</div>
            ) : (
              <div className="adhesion-detail">
                <div className="adhesion-detail-grid">
                  <div>
                    <h4>Candidat</h4>
                    <dl className="member-summary member-summary--compact">
                      <div><dt>Nom</dt><dd>{app.first_name} {app.last_name}</dd></div>
                      <div><dt>Email</dt><dd>{app.email}</dd></div>
                      <div><dt>Téléphone</dt><dd>{app.phone}</dd></div>
                      <div><dt>Ville</dt><dd>{app.city || "—"}</dd></div>
                      <div><dt>Profession</dt><dd>{app.profession}</dd></div>
                      <div><dt>Organisation</dt><dd>{app.company || "—"}</dd></div>
                      <div><dt>Statut demandé</dt><dd>{labels.categories[app.requested_category] || app.requested_category}</dd></div>
                      {app.requested_commission && <div><dt>Commission</dt><dd>{app.requested_commission}</dd></div>}
                      <div><dt>Déposée le</dt><dd>{formatDate(app.created_at)}</dd></div>
                    </dl>
                    {app.motivation && (
                      <>
                        <h4>Motivation</h4>
                        <p className="adhesion-motivation">{app.motivation}</p>
                      </>
                    )}
                  </div>

                  <div>
                    <h4>Compte</h4>
                    <dl className="member-summary member-summary--compact">
                      <div><dt>Utilisateur</dt><dd>{user ? `#${user.id}` : "—"}</dd></div>
                      <div><dt>Email confirmé</dt><dd>{user?.email_verified ? "Oui" : "Non"}</dd></div>
                      <div><dt>Compte actif</dt><dd>{user?.active ? "Oui" : "Non"}</dd></div>
                      <div><dt>Statut demande</dt><dd>{labels.statuses[app.status] || app.status}</dd></div>
                      {app.review_notes && <div><dt>Observations</dt><dd>{app.review_notes}</dd></div>}
                    </dl>

                    <h4>Pièces jointes</h4>
                    {docs.length === 0 ? (
                      <p className="member-hint">Aucune pièce jointe.</p>
                    ) : (
                      <ul className="member-docs member-docs--compact">
                        {docs.map((doc) => (
                          <li key={doc.id}>
                            <span className="member-doc-icon"><FileText size={17} /></span>
                            <span className="member-doc-body">
                              <b>{doc.file_name}</b>
                              <small>{[doc.kind, formatSize(doc.file_size)].filter(Boolean).join(" · ")}</small>
                            </span>
                            <button
                              type="button"
                              className="admin-btn admin-btn--soft admin-btn--sm"
                              onClick={() => downloadDoc(doc)}
                              disabled={busy === `doc-${doc.id}`}
                            >
                              {busy === `doc-${doc.id}` ? <Loader2 className="spin" size={13} /> : <Download size={13} />}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {app.status !== "validee" && (
                  <div className="adhesion-review">
                    <h4>Validation</h4>
                    <div className="admin-form-row">
                      <label className="admin-field">
                        <span>Catégorie</span>
                        <select value={form.category} onChange={(e) => setFormField("category", e.target.value)}>
                          {Object.entries(detail.data.categories || {}).map(([key, value]) => (
                            <option key={key} value={key}>{value.label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="admin-field">
                        <span>Commission</span>
                        <input value={form.commission} onChange={(e) => setFormField("commission", e.target.value)} placeholder="Commission attribuée" />
                      </label>
                    </div>
                    <div className="admin-form-row">
                      <label className="admin-field">
                        <span>Confidentialité</span>
                        <select value={form.confidentiality} onChange={(e) => setFormField("confidentiality", e.target.value)}>
                          {Object.entries(detail.data.confidentiality || {}).map(([key, value]) => (
                            <option key={key} value={key}>{value.label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="admin-field">
                        <span>Niveau d'accès</span>
                        <select value={form.access_level} onChange={(e) => setFormField("access_level", Number(e.target.value))}>
                          <option value={1}>Niveau 1 — public</option>
                          <option value={2}>Niveau 2 — interne</option>
                          <option value={3}>Niveau 3 — restreint</option>
                          <option value={4}>Niveau 4 — confidentiel</option>
                        </select>
                      </label>
                    </div>

                    <div className="adhesion-privileges">
                      {Object.entries(featuresByGroup).map(([group, features]) => (
                        <div key={group}>
                          <span className="adhesion-privileges-group">{group}</span>
                          {features.map((feature) => (
                            <label key={feature.key} className="adhesion-check">
                              <input
                                type="checkbox"
                                checked={Boolean(form.privileges?.[feature.key])}
                                onChange={() => togglePrivilege(feature.key)}
                              />
                              <span>{feature.label} <small>niv. {feature.minLevel}</small></span>
                            </label>
                          ))}
                        </div>
                      ))}
                    </div>

                    <label className="admin-field">
                      <span>Notes / motif (obligatoire en cas de rejet)</span>
                      <textarea rows={2} value={form.notes} onChange={(e) => setFormField("notes", e.target.value)} />
                    </label>

                    <div className="adhesion-actions">
                      <button className="admin-btn admin-btn--ghost" onClick={() => runAction("review")} disabled={!!busy}>
                        {busy === "review" ? <Loader2 className="spin" size={14} /> : <Clock3 size={14} />} Marquer en examen
                      </button>
                      {!user?.email_verified && (
                        <>
                          <button className="admin-btn admin-btn--ghost" onClick={() => runAction("resend")} disabled={!!busy}>
                            {busy === "resend" ? <Loader2 className="spin" size={14} /> : <Send size={14} />} Renvoyer le lien
                          </button>
                          <button className="admin-btn admin-btn--ghost" onClick={() => runAction("confirm-email")} disabled={!!busy}>
                            {busy === "confirm-email" ? <Loader2 className="spin" size={14} /> : <MailCheck size={14} />} Confirmer l'email
                          </button>
                        </>
                      )}
                      <button className="admin-btn admin-btn--primary" onClick={() => runAction("validate", { ...form })} disabled={!!busy}>
                        {busy === "validate" ? <Loader2 className="spin" size={14} /> : <Check size={14} />} Valider le membre
                      </button>
                      <button className="admin-btn admin-btn--ghost danger" onClick={() => runAction("reject", { notes: form.notes })} disabled={!!busy}>
                        {busy === "reject" ? <Loader2 className="spin" size={14} /> : <XCircle size={14} />} Rejeter
                      </button>
                      <button className="admin-btn admin-btn--ghost danger" onClick={removeApplication} disabled={!!busy}>
                        {busy === "delete" ? <Loader2 className="spin" size={14} /> : <Trash2 size={14} />} Supprimer
                      </button>
                    </div>
                  </div>
                )}

                {app.status === "validee" && (
                  <div className="adhesion-review">
                    <h4>Membre validé</h4>
                    <dl className="member-summary member-summary--compact">
                      <div><dt>Code membre</dt><dd>{member?.member_code || "—"}</dd></div>
                      <div><dt>Catégorie</dt><dd>{member?.category || form.category}</dd></div>
                      <div><dt>Confidentialité</dt><dd>{member?.confidentiality || form.confidentiality}</dd></div>
                      <div><dt>Niveau</dt><dd>{member?.access_level ?? form.access_level}</dd></div>
                    </dl>
                    {!user?.email_verified && (
                      <button className="admin-btn admin-btn--ghost" onClick={() => runAction("confirm-email")} disabled={!!busy}>
                        <MailCheck size={14} /> Confirmer l'email
                      </button>
                    )}
                    <p className="member-hint"><ShieldCheck size={14} /> Accès géré depuis « Gestion des membres ».</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
