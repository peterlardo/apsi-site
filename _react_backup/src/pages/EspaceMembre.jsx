import { useEffect, useState } from "react";
import { Navigate, Link, useNavigate } from "react-router-dom";
import {
  BadgeCheck,
  ChevronRight,
  Clock3,
  Download,
  FileText,
  Loader2,
  LogOut,
  ShieldCheck,
  ShieldQuestion,
} from "lucide-react";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import { useAuth } from "../context/AuthContext";
import { memberApi, saveBlobResponse } from "../lib/api";

const TONE_TO_CLASS = {
  gray: "is-gray",
  green: "is-green",
  lime: "is-lime",
  red: "is-red",
};

function formatSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  } catch {
    return value;
  }
}

export default function EspaceMembre() {
  const { user, initializing, logout } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState({ loading: true, error: "", me: null, downloads: null });
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    async function load() {
      setState((s) => ({ ...s, loading: true, error: "" }));
      try {
        const me = await memberApi.me();
        let downloads = null;
        if (me.member) {
          downloads = await memberApi.downloads().catch(() => null);
        }
        if (!cancelled) setState({ loading: false, error: "", me, downloads });
      } catch (err) {
        if (!cancelled) setState({ loading: false, error: err.message || "Impossible de charger l'espace membre.", me: null, downloads: null });
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (initializing) {
    return (
      <div className="admin-loading">
        <Loader2 className="spin" size={20} /> Chargement.
      </div>
    );
  }
  if (!user) return <Navigate to="/connexion" replace />;

  async function handleLogout() {
    await logout();
    navigate("/", { replace: true });
  }

  async function handleDownload(file) {
    setDownloading(file.id);
    try {
      const res = await memberApi.fileBlob(file.id);
      await saveBlobResponse(res, file.file_name);
    } catch (err) {
      setState((s) => ({ ...s, error: err.message || "Téléchargement impossible." }));
    } finally {
      setDownloading(null);
    }
  }

  const me = state.me;
  const member = me?.member;
  const application = me?.application;
  const confidentiality = me?.confidentiality?.[member?.confidentiality];

  return (
    <>
      <PageHero title={<>Mon espace <em>membre</em></>} crumbs={[{ label: "Espace membre" }]} />
      <section className="section member-section">
        <div className="container">
          {state.loading ? (
            <div className="member-status">
              <span className="member-status-icon is-loading"><Loader2 className="spin" size={28} /></span>
              <h2>Chargement de votre espace…</h2>
            </div>
          ) : state.error ? (
            <div className="member-status">
              <span className="member-status-icon is-err"><ShieldQuestion size={28} /></span>
              <h2>Accès indisponible</h2>
              <p>{state.error}</p>
              <div className="member-status-actions">
                <Link to="/" className="btn"><span className="btn-inner">Retour à l'accueil</span></Link>
              </div>
            </div>
          ) : !member ? (
            <Reveal>
              <div className="member-status">
                <span className="member-status-icon is-loading"><Clock3 size={28} /></span>
                <h2>Dossier en cours de traitement</h2>
                <p>{me?.message || "Votre demande d'adhésion est en cours de traitement."}</p>
                {application && (
                  <dl className="member-summary member-summary--compact">
                    <div><dt>Référence</dt><dd>{application.reference}</dd></div>
                    <div><dt>Statut</dt><dd>{application.statusLabel}</dd></div>
                    <div><dt>Déposée le</dt><dd>{formatDate(application.created_at)}</dd></div>
                    {application.review_notes && <div><dt>Observations</dt><dd>{application.review_notes}</dd></div>}
                  </dl>
                )}
                <div className="member-status-actions">
                  <button type="button" className="btn btn--ghost" onClick={handleLogout}>
                    <span className="btn-inner"><LogOut size={16} /> Se déconnecter</span>
                  </button>
                </div>
              </div>
            </Reveal>
          ) : (
            <>
              <Reveal>
                <div className="member-card">
                  <div className="member-card-id">
                    <span className="member-avatar member-avatar--lg">
                      {(member.first_name || "?")[0]}{(member.last_name || "?")[0]}
                    </span>
                    <div>
                      <h2>{member.first_name} {member.last_name}</h2>
                      <p className="member-card-code">{member.member_code || "Membre APSI-CG"}</p>
                      <p className="member-card-email">{member.email}</p>
                    </div>
                  </div>
                  <div className="member-card-badges">
                    <span className="member-tag is-green"><BadgeCheck size={14} /> {member.categoryLabel}</span>
                    <span className={`member-tag ${TONE_TO_CLASS[confidentiality?.tone] || "is-gray"}`}>
                      <ShieldCheck size={14} /> {member.confidentialityLabel}
                    </span>
                    <span className="member-tag is-gray">Niveau {member.access_level}/4</span>
                  </div>
                  <div className="member-card-meta">
                    <div><span>Membre depuis</span><b>{formatDate(member.member_since || member.created_at)}</b></div>
                    <div><span>Commission</span><b>{member.commission || "—"}</b></div>
                    <div><span>Ville</span><b>{member.city || "—"}</b></div>
                    <div><span>Organisation</span><b>{member.company || "—"}</b></div>
                  </div>
                  <button type="button" className="btn btn--ghost member-card-logout" onClick={handleLogout}>
                    <span className="btn-inner"><LogOut size={15} /> Déconnexion</span>
                  </button>
                </div>
              </Reveal>

              {state.error && <div className="form-status form-status--err">{state.error}</div>}

              <div className="member-columns">
                <Reveal>
                  <div className="member-panel member-panel--flat">
                    <h3>Vos accès</h3>
                    <p className="member-hint">
                      Droits attachés à votre statut. Certains accès peuvent être ajustés par l'administration.
                    </p>
                    <div className="member-features">
                      {(me.features || []).map((feature) => (
                        <div key={feature.key} className={`member-feature ${feature.granted ? "is-on" : "is-off"}`}>
                          <span className="member-feature-dot">{feature.granted ? <BadgeCheck size={14} /> : <ShieldQuestion size={14} />}</span>
                          <span>
                            <b>{feature.label}</b>
                            <small>{feature.group} · niveau {feature.minLevel}</small>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>

                <Reveal>
                  <div className="member-panel member-panel--flat">
                    <h3>Documents disponibles</h3>
                    <p className="member-hint">Les fichiers sont filtrés selon votre niveau d'habilitation.</p>
                    {!state.downloads || state.downloads.files.length === 0 ? (
                      <div className="member-empty">
                        <FileText size={22} />
                        Aucun document accessible pour le moment.
                      </div>
                    ) : (
                      <ul className="member-docs">
                        {state.downloads.files.map((file) => (
                          <li key={file.id}>
                            <span className="member-doc-icon"><FileText size={18} /></span>
                            <span className="member-doc-body">
                              <b>{file.title || file.file_name}</b>
                              <small>
                                {[file.category, formatSize(file.file_size)].filter(Boolean).join(" · ")}
                              </small>
                            </span>
                            <button
                              type="button"
                              className="admin-btn admin-btn--soft admin-btn--sm"
                              onClick={() => handleDownload(file)}
                              disabled={downloading === file.id}
                            >
                              {downloading === file.id ? <Loader2 className="spin" size={14} /> : <Download size={14} />}
                              Télécharger
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </Reveal>
              </div>

              {member.role === "admin" || user.role === "admin" ? (
                <p className="member-alt">
                  <Link to="/admin">Accéder à l'administration <ChevronRight size={14} /></Link>
                </p>
              ) : null}
            </>
          )}
        </div>
      </section>
    </>
  );
}
