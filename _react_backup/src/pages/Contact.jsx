import { useState } from "react";
import { Send } from "lucide-react";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import Newsletter from "../components/Newsletter";
import { useLocalizedContent } from "../context/ContentContext";
import { contactApi } from "../lib/api";
import { useLang } from "../context/LangContext";

export default function Contact() {
  const { content: { CONTACT_CARDS, IMAGES } } = useLocalizedContent();
  const { t, lang } = useLang();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", consent_contact: false, consent_newsletter: false });
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const handleChange = (e) => { const { name, value, type, checked } = e.target; setForm({ ...form, [name]: type === "checkbox" ? checked : value }); };
  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return setStatus({ type: "err", text: t("contact.required") });
    if (!form.consent_contact) return setStatus({ type: "err", text: t("contact.consentErr") });
    setSubmitting(true); setStatus(null);
    contactApi.send(form)
      .then(() => { setStatus({ type: "ok", text: t("contact.ok") }); setForm({ name: "", email: "", subject: "", message: "", consent_contact: false, consent_newsletter: false }); })
      .catch((err) => setStatus({ type: "err", text: err.message || t("contact.err") }))
      .finally(() => setSubmitting(false));
  };

  return (
    <>
      <InnerDoc
        title={<>{t("contact.title1")}<em>{t("contact.title2")}</em></>}
        crumbs={[{ label: lang === "en" ? "Contact" : "Contact" }]}
        heroImage={IMAGES.heroContact || `${import.meta.env.BASE_URL}hero-4.jpg`}
        lead={lang==="en" ? "A question, a project, or a need for support? Our team will get back to you quickly." : "Une question, un projet ou un besoin d'accompagnement ? Notre équipe vous répond rapidement."}
        aside={[{href:"#coordonnees",label:lang==="en"?"Contact details":"Coordonnées"},{href:"#message",label:lang==="en"?"Send a message":"Envoyer un message"}]}
      >
        <Reveal><div className="doc-section" id="coordonnees">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"Contact details":"Coordonnées"}</p>
          <h2>{lang==="en"?"How to reach us":"Comment nous joindre"}</h2>
          <div className="doc-cards">
            {CONTACT_CARDS.map((c, i) => { const Icon=c.icon; return (
              <div className="doc-card" key={i}><span className="feature-icon" style={{marginBottom:12}}><Icon size={24} strokeWidth={1.8} /></span><h3>{c.title}</h3>{c.lines.map((l, j) => c.href && j === 0 ? <p key={j}><a href={c.href}>{l}</a></p> : <p key={j}>{l}</p>)}</div>
            ); })}
          </div>
        </div></Reveal>
        <Reveal><div className="doc-section" id="message">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"Message":"Message"}</p>
          <h2>{t("contact.formTitle")}</h2>
          <p>{t("contact.formLead")}</p>
          {status && <div className={`form-status form-status--${status.type}`} style={{marginTop:12}}>{status.text}</div>}
          <form onSubmit={submit} style={{marginTop:18}}>
            <div className="form-row">
              <div className="form-group"><label htmlFor="name">{t("contact.name")}</label><input id="name" name="name" value={form.name} onChange={handleChange} placeholder={t("contact.namePh")} required /></div>
              <div className="form-group"><label htmlFor="email">{t("contact.email")}</label><input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder={t("contact.emailPh")} required /></div>
            </div>
            <div className="form-group"><label htmlFor="subject">{t("contact.subject")}</label><select id="subject" name="subject" value={form.subject} onChange={handleChange}><option value="">{t("contact.subjectPh")}</option>{t("contact.subjectOpts").map((o) => <option key={o}>{o}</option>)}</select></div>
            <div className="form-group"><label htmlFor="message">{t("contact.message")}</label><textarea id="message" name="message" value={form.message} onChange={handleChange} placeholder={t("contact.messagePh")} required /></div>
            <div className="consent-checkboxes">
              <label className="consent-checkbox"><input type="checkbox" name="consent_contact" checked={form.consent_contact} onChange={handleChange} /><span>{t("contact.consent")}</span></label>
              <label className="consent-checkbox"><input type="checkbox" name="consent_newsletter" checked={form.consent_newsletter} onChange={handleChange} /><span>{t("contact.consentNews")}</span></label>
            </div>
            <button type="submit" className="btn" disabled={submitting}><span className="btn-inner">{submitting ? t("common.sending") : t("common.send")}</span><span className="btn-arrow"><Send size={16} /></span></button>
          </form>
        </div></Reveal>
      </InnerDoc>
      <Newsletter />
    </>
  );
}
