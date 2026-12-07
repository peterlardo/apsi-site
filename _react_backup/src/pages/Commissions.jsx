import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import CtaSection from "../components/CtaSection";
import Newsletter from "../components/Newsletter";
import { useLocalizedContent } from "../context/ContentContext";
import { useLang } from "../context/LangContext";

export default function Commissions() {
  const { content: { COMMISSIONS, IMAGES } } = useLocalizedContent();
  const { lang } = useLang();
  const titles = ["Training and certifications","Monitoring and research","Advocacy and institutional relations","Innovation and projects","Litigation and compliance","Communication and media"];
  const texts = [
    "Skills development programs and support toward recognized professional certifications.",
    "Monitoring emerging vulnerabilities and sharing the latest research among experts.",
    "Dialogue with public and private institutions to structure national cybersecurity.",
    "Design and delivery of innovative projects for Congo's digital security.",
    "Regulatory watch (ISO 27001, NIS2, GDPR) and guidance toward compliance.",
    "Awareness campaigns and media outreach on digital risks and protections.",
  ];
  const items = COMMISSIONS.map((c,i)=>({ ...c, title: lang==="en"? (titles[i]||c.title):c.title, text: lang==="en"? (texts[i]||c.text):c.text }));
  return (
    <>
      <InnerDoc
        title={<>{lang==="en"?"Our ":"Nos "}<em>{lang==="en"?"commissions":"commissions"}</em></>}
        crumbs={[{ label: lang==="en"?"Commissions":"Commissions" }]}
        heroImage={IMAGES.heroCommissions}
        lead={lang==="en" ? "Working groups of volunteer professionals advancing APSI-CG's mission in each area of expertise." : "Des groupes de travail de professionnels bénévoles qui font avancer la mission de l'APSI-CG dans chaque domaine d'expertise."}
        aside={items.map((c)=>({href:`#${c.id||c.title}`, label:c.title}))}
        cta={{ text: lang==="en"?"Want to contribute to a commission?":"Vous souhaitez contribuer à une commission ?", to:"/contact", label: lang==="en"?"Get in touch":"Nous contacter" }}
      >
        <Reveal><div className="doc-section" id="liste">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"Commissions":"Commissions"}</p>
          <h2>{lang==="en"?"Working groups serving information security":"Des groupes de travail au service de la sécurité de l'information"}</h2>
          <div className="doc-cards">
            {items.map((c,i)=>{ const Icon=c.icon; return (
              <div className="doc-card" key={i} id={c.id||undefined}>
                <span className="feature-icon" style={{marginBottom:12}}><Icon size={26} strokeWidth={1.8} /></span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            );})}
          </div>
        </div></Reveal>
      </InnerDoc>
      <CtaSection />
      <Newsletter />
    </>
  );
}
