import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import CtaSection from "../components/CtaSection";
import Newsletter from "../components/Newsletter";
import { useLocalizedContent } from "../context/ContentContext";
import { useLang } from "../context/LangContext";

export default function About() {
  const { content: { MEMBER_BENEFITS, VALUES, IMAGES } } = useLocalizedContent();
  const { t, lang, pick } = useLang();

  const values = VALUES.map((v, i) => ({
    icon: v.icon,
    title: pick(v.title, ["Expertise","Integrity","Collaboration"][i] || v.title),
    text: pick(v.text, [
      "Recognized specialists mobilized to raise information security maturity in Congo.",
      "Clear, responsible commitments grounded in respect for rules and people.",
      "A living network where public and private actors move security forward together."
    ][i] || v.text),
  }));

  const benefits = MEMBER_BENEFITS.map((b, i) => ({
    icon: b.icon,
    title: pick(b.title, ["A network of experts","Exclusive training","A collective voice"][i] || b.title),
    text: pick(b.text, [
      "Connect with 850+ information security professionals in Congo and Africa.",
      "Access workshops, certifications and conferences at member rates.",
      "Help shape national practices and decisions in digital security."
    ][i] || b.text),
  }));

  return (
    <>
      <InnerDoc
        title={<>{lang === "en" ? "About " : "À propos d'"}<em>APSI-CG</em></>}
        crumbs={[{ label: t("nav.about") }]}
        heroImage={IMAGES.heroAbout}
        lead={lang === "en"
          ? "Founded in Brazzaville, the Association of Information Security Professionals of Congo (APSI-CG) brings together experts, researchers and practitioners committed to a safer digital ecosystem."
          : "Fondée à Brazzaville, l'Association des Professionnels de la Sécurité de l'Information du Congo (APSI-CG) réunit des experts, chercheurs et praticiens engagés pour un écosystème numérique plus sûr."}
        aside={[{ href: "#mission", label: lang === "en" ? "Mission & values" : "Mission et valeurs" }, { href: "#avantages", label: lang === "en" ? "Member benefits" : "Avantages membres" }, { href: "#engagement", label: lang === "en" ? "Our commitment" : "Notre engagement" }]}
        cta={{ text: lang === "en" ? "Want to contribute to information security in Congo?" : "Vous souhaitez contribuer à la sécurité de l'information au Congo ?", to: "/devenir-membre", label: t("nav.member") }}
      >
        <Reveal>
          <div className="doc-section" id="mission">
            <p className="crumbs-label" style={{color:"var(--text-light)"}}>{t("sections.missionTag")}</p>
            <h2>{t("sections.missionTitle")}</h2>
            <p>{lang === "en" ? "Three pillars guide every decision and action we take." : "Trois piliers guident chacune de nos décisions et de nos actions."}</p>
            <div className="doc-cards">
              {values.map((v, i) => { const Icon = v.icon; return (
                <div className="doc-card" key={i}>
                  <span className="feature-icon" style={{marginBottom:12}}><Icon size={26} strokeWidth={1.8} /></span>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </div>
              ); })}
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="doc-section" id="avantages">
            <p className="crumbs-label" style={{color:"var(--text-light)"}}>{t("sections.benefitsTag")}</p>
            <h2>{t("sections.benefitsTitle")}</h2>
            <div className="doc-cards">
              {benefits.map((b, i) => { const Icon = b.icon; return (
                <div className="doc-card" key={i}>
                  <span className="feature-icon" style={{marginBottom:12}}><Icon size={26} strokeWidth={1.8} /></span>
                  <h3>{b.title}</h3>
                  <p>{b.text}</p>
                  <Link to="/tarifs" className="link-more" style={{marginTop:12, display:"inline-flex"}}>{lang === "en" ? "View pricing" : "Voir les tarifs"} <ArrowRight size={15} /></Link>
                </div>
              ); })}
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="doc-section" id="engagement">
            <p className="crumbs-label" style={{color:"var(--text-light)"}}>{t("sections.aboutTag")}</p>
            <h2>{t("sections.aboutTitle")}</h2>
            <p>{lang === "en"
              ? "We believe in a collaborative approach: industry professionals, companies and public institutions working together to build a safe and resilient Congolese digital ecosystem. Our network now brings together more than 850 active professionals and members."
              : "Nous croyons en une approche collaborative : professionnels du secteur, entreprises et institutions publiques unis pour bâtir un écosystème numérique congolais sûr et résilient. Notre réseau réunit aujourd'hui plus de 850 professionnels et membres actifs."}</p>
          </div>
        </Reveal>
      </InnerDoc>
      <CtaSection img={IMAGES.choose} />
      <Newsletter />
    </>
  );
}
