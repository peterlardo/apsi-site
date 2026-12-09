import { BarChart2, Target, ShieldCheck } from "lucide-react";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import CookieConsent from "../components/CookieConsent";
import { useCookieConsent } from "../context/CookieConsentContext";
import { useLang } from "../context/LangContext";

const COOKIES = [
  {
    name: "apsicg_consent",
    provider: "APSI-CG",
    purpose: "Mémoriser votre choix de consentement aux cookies.",
    purposeEn: "Remember your cookie consent choice.",
    type: "Nécessaire",
    typeEn: "Necessary",
    duration: "1 an",
    durationEn: "1 year",
    icon: ShieldCheck,
  },
  {
    name: "plausible_ignore",
    provider: "Plausible Analytics",
    purpose: "Mesure d'audience anonyme (exemption de cookie de suivi).",
    purposeEn: "Anonymous audience measurement (exempt from tracking cookies).",
    type: "Analyse",
    typeEn: "Analytics",
    duration: "2 ans",
    durationEn: "2 years",
    icon: BarChart2,
  },
  {
    name: "_ga / _gid (facultatif)",
    provider: "Google",
    purpose: "Publicités personnalisées et mesure d'audience (sous consentement).",
    purposeEn: "Personalized advertising and audience measurement (with consent).",
    type: "Marketing",
    typeEn: "Marketing",
    duration: "2 ans / 24h",
    durationEn: "2 years / 24h",
    icon: Target,
  },
];

export default function Cookies() {
  const { acceptAll, rejectAll, saveConsent, consent, categories } = useCookieConsent();
  const { lang, t, pick } = useLang();
  return (
    <>
      <PageHero
        title={lang === "en" ? <>Cookie <em>management</em></> : <>Gestion des <em> Cookies</em></>}
        crumbs={[{ label: "Cookies" }]}
      />
      <section className="section">
        <div className="container legal-content">
          <Reveal>
            <p className="lead">
              {lang === "en"
                ? "APSI-CG does not serve behavioral advertising. To measure its site's audience and improve the user experience, it uses Plausible Analytics, a service exempt from consent when it anonymizes the IP address. No tracking cookie is set without your explicit consent."
                : "APSI-CG ne diffuse pas de publicité comportementale. Pour mesurer l'audience de son site et améliorer l'expérience utilisateur, elle utilise Plausible Analytics, un service exempté de consentement lorsqu'il anonymise l'adresse IP. Aucun cookie de suivi n'est déposé sans votre consentement explicite."}
            </p>
          </Reveal>

          <Reveal delay={80}>
            <h2>{pick("Cookies déposés sur ce site", "Cookies set on this site")}</h2>
            <table className="legal-table">
              <thead>
                <tr>
                  <th>Cookie</th>
                  <th>{pick("Finalité", "Purpose")}</th>
                  <th>{pick("Catégorie", "Category")}</th>
                  <th>{pick("Durée", "Duration")}</th>
                </tr>
              </thead>
              <tbody>
                {COOKIES.map((c, i) => (
                  <tr key={i}>
                    <td>
                      <span className="cookie-row">
                        {(() => {
                          const Icon = c.icon;
                          return <Icon size={16} className="text-teal-700 flex-shrink-0" />;
                        })()}
                        <code>{c.name}</code>
                      </span>
                    </td>
                    <td>{lang === "en" ? c.purposeEn : c.purpose}</td>
                    <td>{lang === "en" ? c.typeEn : c.type}</td>
                    <td>{lang === "en" ? c.durationEn : c.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>

          <Reveal delay={160}>
            <h2>{pick("Gérer vos préférences", "Manage your preferences")}</h2>
            <p>
              {lang === "en"
                ? 'You can change your choice at any time. The "Analytics" option enables audience measurement; the "Marketing" option allows advertising cookies. The "Necessary" option is always active as it is essential for the site to function.'
                : 'Vous pouvez à tout moment modifier votre choix. Le choix "Analyse" active la mesure d\'audience ; le choix "Marketing" autorise les cookies de publicité. Le choix "Nécessaires" est toujours actif car indispensable au fonctionnement du site.'}
            </p>
            <div className="consent-manager">
              <div className="consent-manager__grid">
                {categories.map((c) => (
                  <div key={c.key} className="consent-manager__cat">
                    <label>
                      <input
                        type="checkbox"
                        checked={c.essential ? true : Boolean(consent[c.key])}
                        disabled={c.essential}
                        onChange={(e) =>
                          saveConsent({ ...consent, [c.key]: e.target.checked })
                        }
                      />
                      <span>
                        {t(`cookieConsent.cats.${c.key}.label`)} {c.essential && <span className="consent-badge">{t("cookieConsent.alwaysOn")}</span>}
                      </span>
                    </label>
                    <p className="consent-manager__desc">{t(`cookieConsent.cats.${c.key}.desc`)}</p>
                  </div>
                ))}
              </div>
              <div className="consent-manager__actions">
                <button className="btn btn--sm btn--outline" onClick={rejectAll}>{t("cookieConsent.rejectAll")}</button>
                <button className="btn btn--sm" onClick={acceptAll}>{t("cookieConsent.acceptAll")}</button>
              </div>
            </div>
            <CookieConsent />
          </Reveal>

          <Reveal delay={240}>
            <h2>{pick("Vos droits sur les données de navigation", "Your rights regarding browsing data")}</h2>
            <p>
              {lang === "en" ? (
                <>Under the GDPR and Act No. 29-2019, you have a right of access, rectification and erasure
                relating to browsing data. Reply within 1 month. Send your request to the DPO at{" "}
                <a href="mailto:dpo@apsi.cg">dpo@apsi.cg</a> (copy <a href="mailto:dpo@apsi-cg.org">dpo@apsi-cg.org</a>).</>
              ) : (
                <>Conformément au RGPD et à la loi n° 29-2019, vous disposez d'un droit d'accès, de rectification et d'effacement
                relatifs aux données de navigation. Réponse sous 1 mois. Adressez votre demande au DPO à{" "}
                <a href="mailto:dpo@apsi.cg">dpo@apsi.cg</a> (copie <a href="mailto:dpo@apsi-cg.org">dpo@apsi-cg.org</a>).</>
              )}
            </p>
            <p>
              {lang === "en" ? (
                <>For more information: <a href={`${import.meta.env.BASE_URL}politique-confidentialite`}>Privacy policy</a>.</>
              ) : (
                <>Pour en savoir plus : <a href={`${import.meta.env.BASE_URL}politique-confidentialite`}>Politique de confidentialité</a>.</>
              )}
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
