import { ShieldCheck, Mail, MapPin, Phone, Globe } from "lucide-react";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import { useLocalizedContent } from "../context/ContentContext";
import { useLang } from "../context/LangContext";

export default function MentionsLegales() {
  const { content: { COMPANY, CONTACT_CARDS } } = useLocalizedContent();
  const { lang, pick } = useLang();
  const dateLocale = lang === "en" ? "en-US" : "fr-FR";
  return (
    <>
      <PageHero
        title={lang === "en" ? <>Legal <em>notice</em></> : <>Mentions <em>légales</em></>}
        crumbs={[{ label: pick("Mentions légales", "Legal notice") }]}
      />
      <section className="section">
        <div className="container legal-content">
          <Reveal>
            <p className="lead">
              {lang === "en"
                ? "These legal notices govern access to and use of the apsi-cg.org website. They are governed by Congolese law and, as regards the protection of personal data, by the GDPR (EU 2016/679)."
                : "Les présentes mentions légales encadrent l'accès et l'utilisation du site apsi-cg.org. Elles sont régies par le droit congolais et, en matière de protection des données à caractère personnel, par le RGPD (UE 2016/679)."}
            </p>
          </Reveal>

          <Reveal delay={80}>
            <h2>{pick("Éditeur du site", "Site publisher")}</h2>
            <table className="legal-table">
              <tbody>
                <tr><th>{pick("Raison sociale", "Legal name")}</th><td>{COMPANY.fullName}</td></tr>
                <tr><th>{pick("Forme juridique", "Legal form")}</th><td>{pick(
                  "Association déclarée enregistrement N° … au registre du commerce et du crédit moblier de Brazzaville",
                  "Declared association, registration no. … at the commercial and movable credit register of Brazzaville",
                )}</td></tr>
                <tr><th>{pick("Siège social", "Registered office")}</th><td>{COMPANY.address}, {COMPANY.city}</td></tr>
                <tr><th>{pick("Téléphone", "Phone")}</th><td>{COMPANY.phone}</td></tr>
                <tr><th>E-mail</th><td><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></td></tr>
                <tr><th>{pick("Représentant légal", "Legal representative")}</th><td>{pick("Murphy SEMO — Président", "Murphy SEMO — President")}</td></tr>
                <tr><th>{pick("N° d'identification (RCS)", "Registration no. (RCS)")}</th><td>{pick(
                  "En cours d'immatriculation — numéro communiqué sur demande",
                  "Registration in progress — number available on request",
                )}</td></tr>
              </tbody>
            </table>
          </Reveal>

          <Reveal delay={160}>
            <h2>{pick("Hébergeur", "Hosting provider")}</h2>
            <table className="legal-table">
              <tbody>
                <tr><th>{pick("Hébergeur", "Hosting provider")}</th><td>O2SWITCH — {pick("Siège social : 222-224 Boulevard Gustave Flaubert, 63000 Clermont-Ferrand, France", "Registered office: 222-224 Boulevard Gustave Flaubert, 63000 Clermont-Ferrand, France")} — RCS Clermont-Ferrand 510 909 807 — {pick("tél.", "tel.")} 04 44 44 60 40 — <a href="https://www.o2switch.fr" target="_blank" rel="noreferrer">o2switch.fr</a></td></tr>
                <tr><th>{pick("CDN / Protection (sous-traitant)", "CDN / Protection (processor)")}</th><td>Cloudflare, Inc. — 101 Townsend St, San Francisco, CA 94107, USA — <a href="https://www.cloudflare.com" target="_blank" rel="noreferrer">cloudflare.com</a> — {pick("DPF et CCT", "DPF and SCCs")}</td></tr>
                <tr><th>{pick("Maintenance", "Maintenance")}</th><td>{pick("EROSIS-CONSEIL, Rép. du Congo", "EROSIS-CONSEIL, Rep. of Congo")}</td></tr>
                <tr><th>{pick("Messagerie", "Messaging")}</th><td>O2SWITCH, France</td></tr>
                <tr><th>{pick("Directeur de la publication", "Publisher")}</th><td>Murphy SEMO</td></tr>
              </tbody>
            </table>
          </Reveal>

          <Reveal delay={240}>
            <h2>{pick("Propriété intellectuelle", "Intellectual property")}</h2>
            <p>
              {lang === "en"
                ? "All content on the site (texts, images, graphics, logos, videos, structure) is the exclusive property of APSI-CG or its partners. Any unauthorized reproduction, representation, distribution or use is strictly prohibited and constitutes infringement subject to legal action."
                : "L'ensemble du contenu du site (textes, images, graphismes, logos, vidéos, structure) est la propriété exclusive de APSI-CG ou de ses partenaires. Toute reproduction, représentation, diffusion ou utilisation non autorisée est strictement interdite et constitue une contrefaction passible de sanctions poursuites."}
            </p>
          </Reveal>

          <Reveal delay={320}>
            <h2>Cookies</h2>
            <p>
              {lang === "en" ? (
                <>The site uses necessary cookies and, with your consent, audience measurement cookies. See our{" "}
                <a href={`${import.meta.env.BASE_URL}cookies`}>cookie policy</a> for more information.</>
              ) : (
                <>Le site utilise des cookies nécessaires et, sous votre consentement, des cookies de mesure
                d'audience. Reportez-vous à notre{" "}
                <a href={`${import.meta.env.BASE_URL}cookies`}>politique Cookies</a> pour plus d'informations.</>
              )}
            </p>
          </Reveal>

          <Reveal delay={400}>
            <h2>{pick("Données personnelles", "Personal data")}</h2>
            <p>
              {lang === "en" ? (
                <>The collection and processing of personal data are described in our{" "}
                <a href={`${import.meta.env.BASE_URL}politique-confidentialite`}>privacy policy</a>.</>
              ) : (
                <>La collecte et le traitement des données personnelles sont décrits dans notre{" "}
                <a href={`${import.meta.env.BASE_URL}politique-confidentialite`}>politique de confidentialité</a>.</>
              )}
            </p>
          </Reveal>

          <Reveal delay={480}>
            <h2>{pick("Responsabilité", "Liability")}</h2>
            <p>
              {lang === "en"
                ? "APSI-CG strives to ensure the availability of the site but cannot guarantee the absence of malfunctions or interruptions. It cannot be held liable for direct or indirect damage related to the use of the site."
                : "APSI-CG s'efforce de garantir la disponibilité du site, mais ne peut garantir l'absence de dysfonctionnement ou d'interruptions. Elle ne saurait être tenue responsable des dommages directs ou indirects liés à l'utilisation du site."}
            </p>
          </Reveal>

          <Reveal delay={560}>
            <h2>{pick("Contact du Délégué à la Protection des Données", "Contact the Data Protection Officer")}</h2>
            <div className="contact-grid-simple">
              {CONTACT_CARDS.slice(0, 2).map((c) => (
                <div key={c.title} className="contact-line">
                  <span className="feature-icon"><c.icon size={20} strokeWidth={1.8} /></span>
                  <strong>{c.title}</strong>
                  {c.lines.map((l, j) => (
                    <p key={j}>{l}</p>
                  ))}
                </div>
              ))}
              <div className="contact-line">
                <span className="feature-icon"><Mail size={20} /></span>
                <strong>{pick("E-mail du DPO", "DPO e-mail")}</strong>
                <p><a href="mailto:dpo@apsi-cg.org">dpo@apsi-cg.org</a></p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={640}>
            <p className="legal-small">
              {pick("Mentions légales mises à jour le ", "Legal notice updated on ")}
              {new Date().toLocaleDateString(dateLocale, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
