import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import CtaSection from "../components/CtaSection";
import Newsletter from "../components/Newsletter";
import { useLocalizedContent } from "../context/ContentContext";
import { useLang } from "../context/LangContext";

export default function Projects() {
  const { content: { PROJECTS, IMAGES } } = useLocalizedContent();
  const { lang } = useLang();
  return (
    <>
      <InnerDoc
        title={<>{lang==="en"?"Our ":"Nos "}<em>{lang==="en"?"projects":"projets"}</em></>}
        crumbs={[{ label: lang==="en"?"Projects":"Projets" }]}
        heroImage={IMAGES.heroProjects}
        lead={lang==="en" ? "Concrete missions delivered for public and private organizations in Congo." : "Des missions concrètes menées auprès d'organisations publiques et privées au Congo."}
        aside={[{href:"#projets",label:lang==="en"?"Recent work":"Projets récents"}]}
        cta={{ text: lang==="en"?"Want to discuss your project?":"Vous souhaitez discuter de votre projet ?", to:"/contact", label: lang==="en"?"Get in touch":"Nous contacter" }}
      >
        <Reveal><div className="doc-section" id="projets">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"Recent work":"Projets récents"}</p>
          <h2>{lang==="en"?"Browse our recent projects":"Parcourez nos projets récents"}</h2>
          <div className="doc-cards">
            {PROJECTS.map((p,i)=> (
              <div className="doc-card" key={i}>
                <p className="crumbs-label" style={{color:"var(--text-light)", marginBottom:8}}>{p.tag}</p>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <span className="link-more" style={{marginTop:12, display:"inline-flex"}}><ArrowUpRight size={15} /> {lang==="en"?"Case study":"Étude de cas"}</span>
              </div>
            ))}
          </div>
        </div></Reveal>
      </InnerDoc>
      <CtaSection />
      <Newsletter />
    </>
  );
}
