import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import FaqList from "../components/FaqList";
import Newsletter from "../components/Newsletter";
import { useLocalizedContent } from "../context/ContentContext";
import { useLang } from "../context/LangContext";

export default function FAQ() {
  const { content: { FAQS, IMAGES } } = useLocalizedContent();
  const { t, lang } = useLang();
  return (
    <>
      <InnerDoc
        title={<>{lang==="en"?"Frequently asked ":"Questions "}<em>{lang==="en"?"questions":"fréquentes"}</em></>}
        crumbs={[{ label: "FAQ" }]}
        heroImage={IMAGES.heroFaq}
        lead={lang==="en" ? "Clear answers to the most common questions about our services, process and membership." : "Des réponses claires aux questions les plus courantes sur nos services, notre méthode et l'adhésion."}
        aside={[{href:"#faq",label:"FAQ"}]}
        cta={{ text: lang==="en"?"Still have a question?":"Vous avez encore une question ?", to:"/contact", label:t("common.contactUs") }}
      >
        <Reveal><div className="doc-section" id="faq">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>FAQ</p>
          <h2>{lang==="en"?"Everything you need to know":"Tout ce que vous devez savoir"}</h2>
          <FaqList items={FAQS} />
        </div></Reveal>
      </InnerDoc>
      <Newsletter />
    </>
  );
}
