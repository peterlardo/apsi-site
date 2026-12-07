import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import CtaSection from "../components/CtaSection";
import Newsletter from "../components/Newsletter";
import { useLocalizedContent } from "../context/ContentContext";
import { useLang } from "../context/LangContext";

export default function Services() {
  const { content: { SERVICES, PROCESS, IMAGES } } = useLocalizedContent();
  const { t, lang, pick } = useLang();

  const services = SERVICES.map((s, i) => ({
    icon: s.icon,
    title: pick(s.title, ["Security audit & compliance","Penetration testing","Governance & risk management","Training & awareness","Incident response & SOC","Cloud security & DevSecOps"][i] || s.title),
    text: pick(s.text, [
      "Map your risks and align with international frameworks.",
      "Controlled attack simulations on your infrastructure, apps and networks.",
      "Structure your cybersecurity governance and risk steering.",
      "Build a lasting security culture across your organization.",
      "Fast detection, analysis and resolution of security incidents.",
      "Secure your cloud environments and embed security into DevOps."
    ][i] || s.text),
  }));

  const steps = PROCESS.map((p, i) => ({
    icon: p.icon,
    title: pick(p.title, ["Assess your exposure","Plan the strategy","Deploy & optimize"][i] || p.title),
    text: pick(p.text, [
      "Analyze your context, gather needs and identify weaknesses.",
      "Define tailored strategies for sustainable security growth.",
      "Implement measures and continuously improve security performance."
    ][i] || p.text),
  }));

  return (
    <>
      <InnerDoc
        title={<>{lang === "en" ? "Our " : "Nos "}<em>{lang === "en" ? "services" : "services"}</em></>}
        crumbs={[{ label: t("footer.services") }]}
        heroImage={IMAGES.heroServices}
        lead={lang === "en"
          ? "Six areas of expertise to cover all your information security needs, from audit to incident response."
          : "Six domaines d'expertise pour couvrir l'ensemble de vos besoins en sécurité de l'information, de l'audit à la réponse aux incidents."}
        aside={[{ href: "#offre", label: lang === "en" ? "Our offer" : "Notre offre" }, { href: "#methode", label: lang === "en" ? "Method" : "Méthode" }]}
        cta={{ text: lang === "en" ? "Need a tailored service for your organization?" : "Besoin d'un service adapté à votre organisation ?", to: "/contact", label: t("common.contactUs") }}
      >
        <Reveal>
          <div className="doc-section" id="offre">
            <p className="crumbs-label" style={{color:"var(--text-light)"}}>{t("sections.servicesTag")}</p>
            <h2>{t("sections.servicesTitle")}</h2>
            <p>{t("sections.servicesText")}</p>
            <div className="doc-cards">
              {services.map((s, i) => { const Icon = s.icon; return (
                <div className="doc-card" key={i}>
                  <span className="feature-icon" style={{marginBottom:12}}><Icon size={26} strokeWidth={1.8} /></span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <Link to="/contact" className="link-more" style={{marginTop:12, display:"inline-flex"}}>{lang === "en" ? "Request a quote" : "Demander un devis"} <ArrowRight size={15} /></Link>
                </div>
              ); })}
            </div>
          </div>
        </Reveal>
        <Reveal>
          <div className="doc-section" id="methode">
            <p className="crumbs-label" style={{color:"var(--text-light)"}}>{t("sections.methodTag")}</p>
            <h2>{t("sections.methodTitle")}</h2>
            <p>{t("sections.methodText")}</p>
            <ol className="doc-steps">
              {steps.map((p, i) => { const Icon = p.icon; return (
                <li className="doc-step" key={i}>
                  <div className="doc-step-num">0{i+1}</div>
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </div>
                </li>
              ); })}
            </ol>
          </div>
        </Reveal>
      </InnerDoc>
      <CtaSection />
      <Newsletter />
    </>
  );
}
