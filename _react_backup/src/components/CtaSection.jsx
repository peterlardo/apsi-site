import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "./Reveal";
import { useContent } from "../context/ContentContext";
import { useLang } from "../context/LangContext";

export default function CtaSection({ img }) {
  const { content: { IMAGES } } = useContent();
  const { t } = useLang();
  const src = img || IMAGES.cta;
  return (
    <section className="cta section" style={{ padding: "70px 0" }}>
      <div className="container cta-grid">
        <Reveal>
          <span className="cta-trust">{t("cta.trust")}</span>
          <h2 className="cta-title">
            {t("cta.title")}
          </h2>
          <p>
            {t("cta.text")}
          </p>
          <Link to="/contact" className="btn">
            <span className="btn-inner">{t("cta.btn")}</span>
            <span className="btn-arrow"><ArrowRight size={16} /></span>
          </Link>
        </Reveal>
        <Reveal delay={150}>
          <img className="cta-img" src={src} alt={t("cta.alt")} loading="lazy" />
        </Reveal>
      </div>
    </section>
  );
}
