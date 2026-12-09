import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle, BadgeCheck, ChevronRight, Clock3, Loader2, MailCheck } from "lucide-react";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import { authApi } from "../lib/api";

export default function ConfirmerAdhesion() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [state, setState] = useState({ phase: "loading" });
  const [resend, setResend] = useState({ email: "", busy: false, message: "", error: "" });

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!token) {
        setState({
          phase: "error",
          message: "Ce lien ne contient pas de jeton de confirmation. Vérifiez l'adresse du lien reçu par email.",
        });
        return;
      }
      try {
        const data = await authApi.verifyEmail(token);
        if (cancelled) return;
        setState({ phase: "ok", data });
      } catch (err) {
        if (cancelled) return;
        setState({
          phase: "error",
          message: err.message || "Confirmation impossible.",
          expired: err.code === "lien_expire",
          email: err.data?.email || "",
        });
        if (err.data?.email) setResend((r) => ({ ...r, email: err.data.email }));
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleResend(e) {
    e.preventDefault();
    setResend((r) => ({ ...r, busy: true, message: "", error: "" }));
    try {
      await authApi.resendVerification(resend.email.trim());
      setResend((r) => ({
        ...r,
        busy: false,
        message: "Si l'adresse est enregistrée, un nouveau lien vient d'être envoyé.",
      }));
    } catch (err) {
      setResend((r) => ({ ...r, busy: false, error: err.message || "Envoi impossible." }));
    }
  }

  return (
    <>
      <PageHero title={<>Confirmation <em>d'email</em></>} crumbs={[{ label: "Adhésion" }]} />
      <section className="section member-section">
        <div className="container">
          <Reveal>
            <div className="member-status">
              {state.phase === "loading" && (
                <>
                  <span className="member-status-icon is-loading"><Loader2 className="spin" size={28} /></span>
                  <h2>Vérification du lien…</h2>
                  <p>Nous confirmons votre adresse email, un instant.</p>
                </>
              )}

              {state.phase === "ok" && (
                <>
                  <span className="member-status-icon is-ok"><BadgeCheck size={30} /></span>
                  <h2>Email confirmé</h2>
                  <p>{state.data.message}</p>
                  {state.data.awaitingValidation && (
                    <div className="member-note member-note--info">
                      <Clock3 size={17} />
                      Votre dossier est en attente de validation par l'administration. Vous recevrez un
                      email dès qu'il sera traité.
                    </div>
                  )}
                  <div className="member-status-actions">
                    <Link to="/connexion" className="btn">
                      <span className="btn-inner">Se connecter</span>
                      <span className="btn-arrow"><ChevronRight size={16} /></span>
                    </Link>
                    <Link to="/" className="btn btn--ghost"><span className="btn-inner">Retour à l'accueil</span></Link>
                  </div>
                </>
              )}

              {state.phase === "error" && (
                <>
                  <span className="member-status-icon is-err"><AlertTriangle size={28} /></span>
                  <h2>Lien non valide</h2>
                  <p>{state.message}</p>

                  {state.expired && (
                    <form className="member-resend" onSubmit={handleResend}>
                      <label className="form-group">
                        <span>Adresse email</span>
                        <input
                          type="email"
                          value={resend.email}
                          onChange={(e) => setResend((r) => ({ ...r, email: e.target.value }))}
                          required
                        />
                      </label>
                      <button type="submit" className="btn btn--dark" disabled={resend.busy}>
                        <span className="btn-inner">
                          {resend.busy ? <><Loader2 className="spin" size={16} /> Envoi…</> : <><MailCheck size={16} /> Recevoir un nouveau lien</>}
                        </span>
                      </button>
                      {resend.message && <p className="member-note member-note--ok">{resend.message}</p>}
                      {resend.error && <p className="member-note member-note--err">{resend.error}</p>}
                    </form>
                  )}

                  <div className="member-status-actions">
                    <Link to="/connexion" className="btn"><span className="btn-inner">Se connecter</span></Link>
                    <Link to="/devenir-membre" className="btn btn--ghost"><span className="btn-inner">Déposer une demande</span></Link>
                  </div>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
