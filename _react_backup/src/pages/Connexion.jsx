import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Clock3, Loader2, LockKeyhole, LogIn, MailCheck, ShieldCheck } from "lucide-react";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../lib/api";

function homeFor(user) {
  return user?.role === "admin" ? "/admin" : "/espace-membre";
}

export default function Connexion() {
  const { user, initializing, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [resend, setResend] = useState({ busy: false, message: "", error: "" });

  if (initializing) {
    return (
      <div className="admin-loading">
        <Loader2 className="spin" size={20} /> Chargement.
      </div>
    );
  }
  if (user) return <Navigate to={homeFor(user)} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setCode("");
    setBusy(true);
    try {
      const account = await login(email.trim(), password);
      navigate(homeFor(account), { replace: true });
    } catch (err) {
      setError(err.message || "Connexion impossible.");
      setCode(err.code || "");
      if (err.code === "email_non_verifie") setResend((r) => ({ ...r, message: "", error: "" }));
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    setResend({ busy: true, message: "", error: "" });
    try {
      await authApi.resendVerification(email.trim());
      setResend({
        busy: false,
        message: "Si l'adresse correspond à une demande en cours, un nouveau lien vient d'être envoyé.",
        error: "",
      });
    } catch (err) {
      setResend({ busy: false, message: "", error: err.message || "Envoi impossible." });
    }
  }

  return (
    <>
      <PageHero title={<>Espace <em>membre</em></>} crumbs={[{ label: "Connexion" }]} />
      <section className="section member-section">
        <div className="container">
          <Reveal>
            <div className="member-login">
              <div className="member-login-head">
                <span className="member-status-icon is-ok"><LockKeyhole size={26} /></span>
                <h2>Connexion</h2>
                <p>Accédez à votre espace membre et à vos documents.</p>
              </div>

              {error && <div className="form-status form-status--err">{error}</div>}

              {code === "email_non_verifie" && (
                <div className="member-note member-note--info">
                  <MailCheck size={17} />
                  <div>
                    <p>Confirmation d'email requise avant la première connexion.</p>
                    <button type="button" className="member-inline-btn" onClick={handleResend} disabled={resend.busy}>
                      {resend.busy ? "Envoi…" : "Renvoyer le lien de confirmation"}
                    </button>
                    {resend.message && <p className="member-note member-note--ok">{resend.message}</p>}
                    {resend.error && <p className="member-note member-note--err">{resend.error}</p>}
                  </div>
                </div>
              )}

              {code === "compte_inactif" && (
                <div className="member-note member-note--info">
                  <Clock3 size={17} />
                  Votre dossier est en cours de validation par l'administration. Vous recevrez un email
                  dès qu'il sera validé.
                </div>
              )}

              <form className="member-login-form" onSubmit={handleSubmit}>
                <label className="form-group">
                  <span>Email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    placeholder="vous@exemple.com"
                  />
                </label>
                <label className="form-group">
                  <span>Mot de passe</span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </label>
                <button type="submit" className="btn" disabled={busy}>
                  <span className="btn-inner">
                    {busy ? <><Loader2 className="spin" size={16} /> Connexion…</> : <><LogIn size={16} /> Se connecter</>}
                  </span>
                </button>
              </form>

              <div className="member-login-links">
                <Link to="/devenir-membre">Pas encore membre ? Déposer une demande</Link>
                <Link to="/admin/login"><ShieldCheck size={14} /> Accès administration</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
