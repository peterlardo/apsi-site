import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Loader2,
  LockKeyhole,
  MailCheck,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import { adhesionsApi, authApi, siteBase } from "../lib/api";

const CATEGORIES = [
  {
    key: "nouveau",
    label: "Nouveau membre",
    desc: "Adhésion de base à l'association et accès aux ressources publiques.",
  },
  {
    key: "commission",
    label: "Membre d'une commission",
    desc: "Participation aux travaux d'une commission et accès aux documents internes.",
  },
  {
    key: "bureau",
    label: "Bureau exécutif",
    desc: "Candidature aux instances de gouvernance, accès aux documents confidentiels.",
  },
];

const DOC_KINDS = [
  { key: "justificatif", label: "Justificatif" },
  { key: "diplome", label: "Diplôme / certification" },
  { key: "identite", label: "Pièce d'identité" },
  { key: "cv", label: "CV" },
  { key: "autre", label: "Autre" },
];

const STEPS = [
  { id: 1, label: "Identité", icon: UserRound },
  { id: 2, label: "Parcours", icon: Briefcase },
  { id: 3, label: "Pièces", icon: FileText },
  { id: 4, label: "Compte", icon: LockKeyhole },
  { id: 5, label: "Récapitulatif", icon: ClipboardCheck },
];

const EMPTY = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  city: "",
  profession: "",
  company: "",
  requested_category: "nouveau",
  requested_commission: "",
  motivation: "",
  password: "",
  confirm: "",
  consent: false,
};

const MAX_FILE = 5 * 1024 * 1024;
const MAX_TOTAL = 15 * 1024 * 1024;
const MAX_FILES = 5;
const ALLOWED = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export default function DevenirMembre() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [details, setDetails] = useState([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [resendState, setResendState] = useState({ busy: false, message: "", error: "" });
  const fileInput = useRef(null);

  const totalBytes = useMemo(() => files.reduce((sum, f) => sum + f.file.size, 0), [files]);

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function validateStep(current) {
    if (current === 1) {
      if (!form.first_name.trim() || !form.last_name.trim()) return "Indiquez votre prénom et votre nom.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return "Adresse email invalide.";
      if (!form.phone.trim()) return "Le numéro de téléphone est requis.";
    }
    if (current === 2) {
      if (!form.profession.trim()) return "Indiquez votre profession.";
      if (form.requested_category === "commission" && !form.requested_commission.trim()) {
        return "Précisez la commission souhaitée.";
      }
    }
    if (current === 4) {
      if (form.password.length < 8) return "Le mot de passe doit contenir au moins 8 caractères.";
      if (form.password !== form.confirm) return "Les deux mots de passe ne correspondent pas.";
      if (!form.consent) return "Vous devez accepter la politique de confidentialité.";
    }
    return "";
  }

  function goNext() {
    const message = validateStep(step);
    if (message) {
      setError(message);
      return;
    }
    setError("");
    setStep((s) => Math.min(5, s + 1));
  }

  function goBack() {
    setError("");
    setStep((s) => Math.max(1, s - 1));
  }

  function addFiles(list) {
    setError("");
    const next = [...files];
    for (const file of Array.from(list)) {
      if (next.length >= MAX_FILES) {
        setError(`Vous pouvez joindre au maximum ${MAX_FILES} pièces.`);
        break;
      }
      if (!ALLOWED.includes(file.type)) {
        setError(`« ${file.name} » n'est pas au format PDF, JPG, PNG ou WEBP.`);
        continue;
      }
      if (file.size > MAX_FILE) {
        setError(`« ${file.name} » dépasse 5 Mo.`);
        continue;
      }
      const projected = next.reduce((sum, f) => sum + f.file.size, 0) + file.size;
      if (projected > MAX_TOTAL) {
        setError("Le total des pièces ne doit pas dépasser 15 Mo.");
        break;
      }
      next.push({ id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`, file, kind: "justificatif" });
    }
    setFiles(next);
    if (fileInput.current) fileInput.current.value = "";
  }

  function removeFile(id) {
    setFiles((list) => list.filter((f) => f.id !== id));
  }

  function setKind(id, kind) {
    setFiles((list) => list.map((f) => (f.id === id ? { ...f, kind } : f)));
  }

  async function submit() {
    for (let s = 1; s <= 4; s += 1) {
      const message = validateStep(s);
      if (message) {
        setStep(s);
        setError(message);
        return;
      }
    }
    setBusy(true);
    setError("");
    setDetails([]);
    try {
      const payload = new FormData();
      [
        "first_name",
        "last_name",
        "email",
        "phone",
        "city",
        "profession",
        "company",
        "requested_category",
        "requested_commission",
        "motivation",
        "password",
      ].forEach((key) => payload.append(key, String(form[key] ?? "")));
      payload.append("consent", form.consent ? "1" : "0");
      payload.append("site_url", siteBase());
      files.forEach((entry, index) => {
        const safe = entry.file.name.replace(/[^\w.\-]/g, "_");
        const unique = `p${index}-${safe}`;
        payload.append("documents", entry.file, unique);
        payload.append(`document_kind_${unique}`, entry.kind);
      });
      const data = await adhesionsApi.submit(payload);
      setResult(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message || "Impossible d'envoyer votre demande.");
      if (Array.isArray(err.data?.errors)) setDetails(err.data.errors);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setResendState({ busy: true, message: "", error: "" });
    try {
      await authApi.resendVerification(result?.email || form.email);
      setResendState({
        busy: false,
        message: "Si l'adresse est enregistrée, un nouvel email de confirmation vient de partir.",
        error: "",
      });
    } catch (err) {
      setResendState({ busy: false, message: "", error: err.message || "Envoi impossible." });
    }
  }

  return (
    <>
      <PageHero
        title={<>Devenir <em>membre</em></>}
        crumbs={[{ label: "Adhésion" }]}
      />

      <section className="section member-section">
        <div className="container">
          {!result && (
            <p className="member-lead">
              Rejoignez l'Association pour la Promotion de la Sécurité de l'Information au Congo.
              Votre demande est étudiée par l'administration avant l'ouverture de votre espace.
            </p>
          )}
          {result ? (
            <Reveal>
              <div className="member-success">
                <span className="member-success-icon"><MailCheck size={30} /></span>
                <h2>Demande enregistrée</h2>
                <p className="member-success-ref">Référence <b>{result.reference}</b></p>
                <p>
                  {result.emailSent
                    ? "Un email de confirmation vient d'être envoyé à "
                    : "L'email de confirmation n'a pas pu être envoyé. Utilisez le bouton ci-dessous ou contactez l'administration. Adresse concernée : "}
                  <b>{result.email}</b>.
                </p>
                <ol className="member-success-steps">
                  <li>Ouvrez l'email et cliquez sur « Confirmer mon adresse email ».</li>
                  <li>Votre dossier passe ensuite en validation par l'administration.</li>
                  <li>Une fois validé, connectez-vous pour accéder à votre espace membre.</li>
                </ol>
                <div className="member-success-actions">
                  <button type="button" className="btn btn--dark" onClick={resend} disabled={resendState.busy}>
                    <span className="btn-inner">{resendState.busy ? "Envoi…" : "Renvoyer le lien"}</span>
                  </button>
                  <Link to="/connexion" className="btn">
                    <span className="btn-inner">Aller à la connexion</span>
                    <span className="btn-arrow"><ChevronRight size={16} /></span>
                  </Link>
                </div>
                {resendState.message && <p className="member-note member-note--ok">{resendState.message}</p>}
                {resendState.error && <p className="member-note member-note--err">{resendState.error}</p>}
              </div>
            </Reveal>
          ) : (
            <div className="member-shell">
              <div className="member-intro">
                <h2>Formulaire d'adhésion</h2>
                <p>
                  Cinq étapes, environ 5 minutes. Vos informations restent confidentielles et ne sont
                  utilisées que pour l'étude de votre dossier.
                </p>
                <ul className="member-reassure">
                  <li><Check size={16} /> Confirmation de votre email par lien sécurisé</li>
                  <li><Check size={16} /> Validation du dossier par l'administration</li>
                  <li><Check size={16} /> Accès progressif selon votre niveau d'habilitation</li>
                </ul>
              </div>

              <div className="member-steps" role="list">
                {STEPS.map((item) => {
                  const Icon = item.icon;
                  const state = item.id < step ? "is-done" : item.id === step ? "is-current" : "";
                  return (
                    <div key={item.id} className={`member-step ${state}`} role="listitem">
                      <span className="member-step-dot">
                        {item.id < step ? <Check size={14} /> : <Icon size={15} />}
                      </span>
                      <span className="member-step-label">{item.label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="member-panel">
                {error && (
                  <div className="form-status form-status--err">
                    {error}
                    {details.length > 1 && (
                      <ul>{details.map((d, i) => (<li key={i}>{d}</li>))}</ul>
                    )}
                  </div>
                )}

                {step === 1 && (
                  <div className="member-fields">
                    <h3>Vos informations personnelles</h3>
                    <div className="member-grid">
                      <label className="form-group">
                        <span>Prénom *</span>
                        <input value={form.first_name} onChange={(e) => setField("first_name", e.target.value)} autoComplete="given-name" />
                      </label>
                      <label className="form-group">
                        <span>Nom *</span>
                        <input value={form.last_name} onChange={(e) => setField("last_name", e.target.value)} autoComplete="family-name" />
                      </label>
                      <label className="form-group">
                        <span>Email *</span>
                        <input type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} autoComplete="email" placeholder="vous@exemple.com" />
                      </label>
                      <label className="form-group">
                        <span>Téléphone *</span>
                        <input value={form.phone} onChange={(e) => setField("phone", e.target.value)} autoComplete="tel" placeholder="+242 06 000 00 00" />
                      </label>
                      <label className="form-group">
                        <span>Ville</span>
                        <input value={form.city} onChange={(e) => setField("city", e.target.value)} placeholder="Brazzaville" />
                      </label>
                    </div>
                    <p className="member-hint">L'email saisi servira d'identifiant de connexion et recevra le lien de confirmation.</p>
                  </div>
                )}

                {step === 2 && (
                  <div className="member-fields">
                    <h3>Votre parcours professionnel</h3>
                    <div className="member-grid">
                      <label className="form-group">
                        <span>Profession *</span>
                        <input value={form.profession} onChange={(e) => setField("profession", e.target.value)} placeholder="Ex. Ingénieur cybersécurité" />
                      </label>
                      <label className="form-group">
                        <span>Organisation</span>
                        <input value={form.company} onChange={(e) => setField("company", e.target.value)} placeholder="Employeur, université…" />
                      </label>
                    </div>

                    <div className="member-choice-label">Statut demandé *</div>
                    <div className="member-choices">
                      {CATEGORIES.map((cat) => (
                        <label key={cat.key} className={`member-choice ${form.requested_category === cat.key ? "is-selected" : ""}`}>
                          <input
                            type="radio"
                            name="requested_category"
                            value={cat.key}
                            checked={form.requested_category === cat.key}
                            onChange={() => setField("requested_category", cat.key)}
                          />
                          <span className="member-choice-body">
                            <b>{cat.label}</b>
                            <small>{cat.desc}</small>
                          </span>
                        </label>
                      ))}
                    </div>

                    {form.requested_category === "commission" && (
                      <label className="form-group">
                        <span>Commission souhaitée *</span>
                        <select value={form.requested_commission} onChange={(e) => setField("requested_commission", e.target.value)}>
                          <option value="">Sélectionner…</option>
                          <option>Formations et certifications</option>
                          <option>Veille et Recherches</option>
                          <option>Plaidoyer et relations institutionnelles</option>
                          <option>Innovation et projets</option>
                          <option>Contentieux et Conformité</option>
                          <option>Communication et Médias</option>
                        </select>
                      </label>
                    )}

                    <label className="form-group">
                      <span>Motivation</span>
                      <textarea
                        rows={4}
                        maxLength={2000}
                        value={form.motivation}
                        onChange={(e) => setField("motivation", e.target.value)}
                        placeholder="Pourquoi souhaitez-vous rejoindre l'APSI-CG ?"
                      />
                      <small className="member-count">{form.motivation.length}/2000</small>
                    </label>
                  </div>
                )}

                {step === 3 && (
                  <div className="member-fields">
                    <h3>Pièces justificatives</h3>
                    <p className="member-hint">
                      Facultatif mais recommandé : CV, diplôme, pièce d'identité. Formats PDF, JPG, PNG ou
                      WEBP. 5 fichiers max, 5 Mo chacun, 15 Mo au total.
                    </p>
                    <input
                      ref={fileInput}
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={(e) => addFiles(e.target.files)}
                      className="member-file-input"
                      id="member-documents"
                    />
                    <label htmlFor="member-documents" className="member-dropzone">
                      <Upload size={22} />
                      <b>Ajouter des pièces</b>
                      <small>Cliquez pour parcourir vos fichiers</small>
                    </label>

                    {files.length > 0 && (
                      <ul className="member-file-list">
                        {files.map((entry) => (
                          <li key={entry.id}>
                            <FileText size={17} />
                            <span className="member-file-name">
                              <b>{entry.file.name}</b>
                              <small>{formatSize(entry.file.size)}</small>
                            </span>
                            <select value={entry.kind} onChange={(e) => setKind(entry.id, e.target.value)} aria-label="Type de pièce">
                              {DOC_KINDS.map((kind) => (<option key={kind.key} value={kind.key}>{kind.label}</option>))}
                            </select>
                            <button type="button" onClick={() => removeFile(entry.id)} title="Retirer">
                              <X size={15} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {files.length > 0 && <p className="member-hint">{files.length}/{MAX_FILES} pièces · {formatSize(totalBytes)}</p>}
                  </div>
                )}

                {step === 4 && (
                  <div className="member-fields">
                    <h3>Créer votre accès</h3>
                    <div className="member-grid">
                      <label className="form-group">
                        <span>Mot de passe *</span>
                        <input type="password" value={form.password} onChange={(e) => setField("password", e.target.value)} autoComplete="new-password" />
                        <small className="member-hint">8 caractères minimum.</small>
                      </label>
                      <label className="form-group">
                        <span>Confirmer le mot de passe *</span>
                        <input type="password" value={form.confirm} onChange={(e) => setField("confirm", e.target.value)} autoComplete="new-password" />
                      </label>
                    </div>
                    <label className="consent-checkbox">
                      <input type="checkbox" checked={form.consent} onChange={(e) => setField("consent", e.target.checked)} />
                      <span>
                        J'accepte la <Link to="/politique-confidentialite">politique de confidentialité</Link> et le
                        traitement de mes données pour l'étude de ma demande.
                      </span>
                    </label>
                  </div>
                )}

                {step === 5 && (
                  <div className="member-fields">
                    <h3>Vérifiez votre demande</h3>
                    <dl className="member-summary">
                      <div><dt>Nom complet</dt><dd>{form.first_name} {form.last_name}</dd></div>
                      <div><dt>Email</dt><dd>{form.email}</dd></div>
                      <div><dt>Téléphone</dt><dd>{form.phone}</dd></div>
                      <div><dt>Ville</dt><dd>{form.city || "—"}</dd></div>
                      <div><dt>Profession</dt><dd>{form.profession}</dd></div>
                      <div><dt>Organisation</dt><dd>{form.company || "—"}</dd></div>
                      <div><dt>Statut demandé</dt><dd>{CATEGORIES.find((c) => c.key === form.requested_category)?.label}</dd></div>
                      {form.requested_category === "commission" && (
                        <div><dt>Commission</dt><dd>{form.requested_commission}</dd></div>
                      )}
                      <div><dt>Pièces jointes</dt><dd>{files.length ? `${files.length} fichier(s)` : "Aucune"}</dd></div>
                    </dl>
                    <p className="member-hint">
                      Un email de confirmation sera envoyé à <b>{form.email}</b> dès l'enregistrement.
                    </p>
                  </div>
                )}

                <div className="member-actions">
                  {step > 1 ? (
                    <button type="button" className="btn btn--ghost" onClick={goBack} disabled={busy}>
                      <span className="btn-inner"><ChevronLeft size={16} /> Précédent</span>
                    </button>
                  ) : (
                    <span />
                  )}
                  {step < 5 ? (
                    <button type="button" className="btn" onClick={goNext}>
                      <span className="btn-inner">Continuer</span>
                      <span className="btn-arrow"><ChevronRight size={16} /></span>
                    </button>
                  ) : (
                    <button type="button" className="btn" onClick={submit} disabled={busy}>
                      <span className="btn-inner">{busy ? <><Loader2 className="spin" size={16} /> Envoi…</> : "Envoyer ma demande"}</span>
                      {!busy && <span className="btn-arrow"><ChevronRight size={16} /></span>}
                    </button>
                  )}
                </div>
              </div>

              <p className="member-alt">
                Déjà membre ? <Link to="/connexion">Connectez-vous à votre espace</Link>
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
