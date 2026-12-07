import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import Newsletter from "../components/Newsletter";
import { useLocalizedContent } from "../context/ContentContext";
import { useLang } from "../context/LangContext";

export default function Team() {
  const { content: { TEAM, EXTRA_TEAM, IMAGES } } = useLocalizedContent();
  const { t, lang } = useLang();
  return (
    <>
      <InnerDoc
        title={<>{lang==="en"?"Our ":"Notre "}<em>{lang==="en"?"team":"équipe"}</em></>}
        crumbs={[{ label: t("nav.team") }]}
        heroImage={IMAGES.heroTeam}
        lead={lang==="en" ? "The people who lead APSI-CG and the expert members who drive its commissions." : "Les personnes qui pilotent l'APSI-CG et les experts qui animent ses commissions."}
        aside={[{href:"#bureau",label:lang==="en"?"Executive board":"Bureau exécutif"},{href:"#experts",label:lang==="en"?"Commission experts":"Experts des commissions"}]}
        cta={{ text: lang==="en"?"Want to join the APSI-CG network?":"Vous souhaitez rejoindre le réseau APSI-CG ?", to:"/contact", label:t("common.contactUs") }}
      >
        <Reveal><div className="doc-section" id="bureau">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"Executive board":"Bureau exécutif"}</p>
          <h2>{lang==="en"?"The executive board":"Le bureau exécutif"}</h2>
          <p>{lang==="en"?"Members who steer the association and its activities.":"Les membres qui pilotent l'association et ses activités."}</p>
          <div className="team-grid" style={{marginTop:24}}>
            {TEAM.map((m,i)=>(<Reveal key={i} delay={i*90}><div className="team-card"><div className="team-photo"><img src={m.img} alt={m.name} loading="lazy"/></div><div className="team-info"><h3>{m.name}</h3><span>{m.role}</span></div></div></Reveal>))}
          </div>
        </div></Reveal>
        <Reveal><div className="doc-section" id="experts">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"Commission experts":"Nos experts dans les commissions"}</p>
          <h2>{lang==="en"?"Our reference experts":"Nos experts référents"}</h2>
          <p>{lang==="en"?"Recognized specialists in their respective information security fields.":"Des spécialistes reconnus dans leurs domaines respectifs de la sécurité de l'information."}</p>
          <div className="team-grid" style={{marginTop:24}}>
            {EXTRA_TEAM.map((m,i)=>(<Reveal key={i} delay={i*90}><div className="team-card"><div className="team-photo"><img src={m.img} alt={m.name} loading="lazy"/></div><div className="team-info"><h3>{m.name}</h3><span>{m.role}</span></div></div></Reveal>))}
          </div>
        </div></Reveal>
      </InnerDoc>
      <Newsletter />
    </>
  );
}
