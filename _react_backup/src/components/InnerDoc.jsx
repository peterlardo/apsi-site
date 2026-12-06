import { Link } from "react-router-dom";
import PageHero from "./PageHero";
import Reveal from "./Reveal";
import { useLang } from "../context/LangContext";

export default function InnerDoc({ title, crumbs, heroImage, lead, aside, children, cta }) {
  const { t } = useLang();
  return (
    <>
      <PageHero title={title} crumbs={crumbs} image={heroImage} />
      <section className="section">
        <div className="container doc-layout">
          <aside className="doc-aside">
            <p className="doc-aside-title">{t("common.onThisPage")}</p>
            <ul className="doc-nav">
              {(aside || []).map((item) => (
                <li key={item.href}><a href={item.href}>{item.label}</a></li>
              ))}
            </ul>
          </aside>
          <div className="doc-main">
            {lead && <Reveal><p className="doc-lead">{lead}</p></Reveal>}
            {children}
            {cta && (
              <Reveal>
                <div className="doc-cta">
                  <p>{cta.text}</p>
                  <Link to={cta.to} className="btn"><span className="btn-inner">{cta.label}</span></Link>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
