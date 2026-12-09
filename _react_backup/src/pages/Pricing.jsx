import { Link } from "react-router-dom";
import { Check, X, ArrowRight, Sparkles } from "lucide-react";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import Newsletter from "../components/Newsletter";
import { useLocalizedContent } from "../context/ContentContext";
import FaqList from "../components/FaqList";
import { useLang } from "../context/LangContext";

export default function Pricing() {
  const { content: { PRICING, FAQS, IMAGES } } = useLocalizedContent();
  const { lang } = useLang();
  return (
    <>
      <InnerDoc
        title={<>{lang==="en"?"Pricing & ":"Tarifs & "}<em>{lang==="en"?"membership":"adhésion"}</em></>}
        crumbs={[{ label: lang==="en"?"Pricing":"Tarifs" }]}
        heroImage={IMAGES.heroPricing}
        lead={lang==="en" ? "Simple, transparent plans for professionals and organizations." : "Des formules simples et transparentes pour les professionnels comme pour les organisations."}
        aside={[{href:"#formules",label:lang==="en"?"Plans":"Formules"},{href:"#faq-adhesion",label:lang==="en"?"Membership FAQ":"Questions adhésion"}]}
        cta={{ text: lang==="en"?"Need help choosing a plan?":"Besoin d'aide pour choisir une formule ?", to:"/contact", label: lang==="en"?"Contact us":"Nous contacter" }}
      >
        <Reveal><div className="doc-section" id="formules">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"Our plans":"Nos tarifs"}</p>
          <h2>{lang==="en"?"Choose your membership plan":"Choisissez votre formule d'adhésion"}</h2>
          <div className="pricing-grid" style={{marginTop:24}}>
            {PRICING.map((p, i) => (
              <Reveal key={i} delay={i * 100}>
                <div className={`price-card ${p.featured ? "price-card--featured" : ""}`}>
                  {p.featured && <Sparkles size={20} style={{ color: "var(--lime-400)", position: "absolute", top: 26, left: 32 }} />}
                  <span className="price-name">{p.name}</span>
                  <div className="price-amount"><b>{p.price}</b><span>{p.period}</span></div>
                  <p className="price-desc">{p.desc}</p>
                  <ul className="price-feats">
                    {p.features.map((f, j) => (<li key={j}>{f.included ? <Check size={17} /> : <X size={17} className="lucide-x" />}<span style={f.included ? {} : { opacity: 0.55 }}>{f.text}</span></li>))}
                  </ul>
                  <Link to="/devenir-membre" className={`btn ${p.featured ? "" : "btn--dark"}`}>
                    <span className="btn-inner">{p.featured ? (lang==="en"?"Join now":"Adhérer maintenant") : (lang==="en"?"Choose this plan":"Choisir cette formule")}</span>
                    <span className="btn-arrow"><ArrowRight size={16} /></span>
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div></Reveal>
        <Reveal><div className="doc-section" id="faq-adhesion">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>FAQ</p>
          <h2>{lang==="en"?"Membership questions":"Questions sur l'adhésion"}</h2>
          <FaqList items={FAQS.slice(0, 4)} />
        </div></Reveal>
      </InnerDoc>
      <Newsletter />
    </>
  );
}
