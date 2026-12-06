import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import Reveal from "./Reveal";
import { newsletterApi } from "../lib/api";
import { useLang } from "../context/LangContext";

export default function Newsletter() {
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => { newsletterApi.count().then((d) => { if (d?.count) setCount(d.count); }).catch(() => {}); }, []);

  const submit = (e) => {
    e.preventDefault(); setError("");
    if (!email.trim()) return setError(t("newsletter.required"));
    if (!consent) return setError(t("newsletter.consentErr"));
    setSubmitting(true);
    newsletterApi.subscribe({ email, consent_newsletter: true, consent_source: "newsletter_footer" })
      .then(() => { setSent(true); setEmail(""); setConsent(false); setCount((c) => c + 1); setTimeout(() => setSent(false), 6000); })
      .catch((err) => setError(err.message || t("contact.err")))
      .finally(() => setSubmitting(false));
  };

  return (
    <section className="newsletter section" style={{ padding: "60px 0", background: "#fff", color: "var(--teal)" }}>
      <div className="container newsletter-inner">
        <Reveal><h2>{t("newsletter.title")}</h2><p>{t("newsletter.text")}</p></Reveal>
        <Reveal delay={120}>
          <form onSubmit={submit} aria-label="Newsletter">
            <div className="newsletter-form">
              <input type="email" required placeholder={t("newsletter.ph")} value={email} onChange={(e) => setEmail(e.target.value)} disabled={submitting} />
              <button type="submit" className="btn btn--sm" disabled={submitting}>
                <span className="btn-inner">{submitting ? t("newsletter.sending") : t("newsletter.btn")}</span>
                <span className="btn-arrow"><Send size={16} /></span>
              </button>
            </div>
            <label className="consent-checkbox consent-checkbox--inline">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
              <span>{t("newsletter.consent")} <a href={`${import.meta.env.BASE_URL}politique-confidentialite`} className="consent-link">{t("newsletter.privacy")}</a></span>
            </label>
            {sent && <p className="newsletter-note" style={{ color: "var(--lime-400)" }}>{t("newsletter.thanks")}</p>}
            {error && <p className="newsletter-note" style={{ color: "#fca5a5" }}>{error}</p>}
            <p className="newsletter-note">{count > 0 ? `${count}+ ` : ""}{t("newsletter.note")}</p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
