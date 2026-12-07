import { useEffect, useMemo, useState } from "react";
import { Calendar, MapPin, Filter, ArrowUpDown } from "lucide-react";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import CtaSection from "../components/CtaSection";
import Newsletter from "../components/Newsletter";
import { useLocalizedContent } from "../context/ContentContext";
import { getEvents } from "../lib/api";
import { useLang } from "../context/LangContext";

const trunc = (s, n = 20) => { if (!s) return ""; const w = s.split(/\s+/); return w.length <= n ? s : w.slice(0, n).join(" ") + "."; };

export default function Evenements() {
  const { content: { EVENTS, IMAGES } } = useLocalizedContent();
  const { lang } = useLang();
  const [apiEvents, setApiEvents] = useState(null);
  const [sortBy, setSortBy] = useState("newest");
  const [filterCat, setFilterCat] = useState("all");
  useEffect(() => { getEvents().then((data) => { if (Array.isArray(data) && data.length > 0) setApiEvents(data); }).catch(() => {}); }, []);
  const allEvents = apiEvents || EVENTS || [];
  const categories = useMemo(() => [...new Set(allEvents.map((e) => e.category).filter(Boolean))].sort(), [allEvents]);
  const filtered = useMemo(() => {
    let list = [...allEvents];
    if (filterCat !== "all") list = list.filter((e) => e.category === filterCat);
    if (sortBy === "newest") list.sort((a,b)=>(b.created_at||b.date||"").localeCompare(a.created_at||a.date||""));
    else if (sortBy === "oldest") list.sort((a,b)=>(a.created_at||a.date||"").localeCompare(b.created_at||b.date||""));
    else if (sortBy === "alpha") list.sort((a,b)=>(a.title||"").localeCompare(b.title||""));
    return list;
  }, [allEvents, sortBy, filterCat]);
  const isApiData = !!apiEvents;

  return (
    <>
      <InnerDoc
        title={<>{lang==="en"?"Our ":"Nos "}<em>{lang==="en"?"events":"événements"}</em></>}
        crumbs={[{ label: lang==="en"?"Events":"Événements" }]}
        heroImage={IMAGES.heroEvenements}
        lead={lang==="en" ? "Conferences, workshops and competitions bringing together Congo's cybersecurity community." : "Conférences, ateliers, compétitions : nos événements rassemblent les acteurs de la cybersécurité congolaise."}
        aside={[{href:"#liste",label:lang==="en"?"Events list":"Liste des événements"}]}
        cta={{ text: lang==="en"?"Want to take part in our next event?":"Vous souhaitez participer à notre prochain événement ?", to:"/contact", label: lang==="en"?"Contact us":"Nous contacter" }}
      >
        <Reveal><div className="doc-section" id="liste">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"Events":"Événements"}</p>
          <h2>{lang==="en"?"Join the information security community":"Rejoignez la communauté de la sécurité de l'information"}</h2>
          {isApiData && (
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "16px 0 24px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Filter size={15} style={{ color: "var(--teal)" }} />
                <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} style={{ padding: "8px 14px", borderRadius: 8, border: "1.5px solid var(--border)", fontSize: 14, fontFamily: "inherit" }}>
                  <option value="all">{lang==="en"?"All categories":"Toutes les catégories"}</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <ArrowUpDown size={15} style={{ color: "var(--teal)" }} />
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ padding: "8px 14px", borderRadius: 8, border: "1.5px solid var(--border)", fontSize: 14, fontFamily: "inherit" }}>
                  <option value="newest">{lang==="en"?"Newest":"Plus récents"}</option>
                  <option value="oldest">{lang==="en"?"Oldest":"Plus anciens"}</option>
                  <option value="alpha">{lang==="en"?"Alphabetical":"Alphabétique"}</option>
                </select>
              </div>
            </div>
          )}
          <div className="doc-cards">
            {filtered.map((e, i) => (
              <div className="doc-card" key={e.id || i}>
                {e.image && <div style={{ width: "calc(100% + 44px)", height: 180, overflow: "hidden", borderRadius: "12px 12px 0 0", margin: "-22px -22px 16px" }}><img src={e.image} alt={e.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} loading="lazy" /></div>}
                {e.category && <p className="crumbs-label" style={{color:"var(--text-light)", marginBottom:8}}>{e.category}</p>}
                <h3>{e.title}</h3>
                <p style={{ display:"flex", gap:12, flexWrap:"wrap", fontSize:13.5, color:"var(--muted)", marginBottom:10 }}>
                  <span style={{display:"inline-flex",alignItems:"center",gap:4}}><Calendar size={13}/> {e.date}</span>
                  <span style={{display:"inline-flex",alignItems:"center",gap:4}}><MapPin size={13}/> {e.place}</span>
                </p>
                <p>{isApiData ? trunc(e.text || e.excerpt || "") : (e.text || e.excerpt || "")}</p>
              </div>
            ))}
          </div>
          {filtered.length === 0 && <p style={{ marginTop: 18, color: "var(--muted)" }}>{lang==="en"?"No events match your filter.":"Aucun événement ne correspond à votre filtre."}</p>}
        </div></Reveal>
      </InnerDoc>
      <CtaSection />
      <Newsletter />
    </>
  );
}
