import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Search } from "lucide-react";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import Newsletter from "../components/Newsletter";
import { useLocalizedContent } from "../context/ContentContext";
import { useLang } from "../context/LangContext";

const FILTER_ALL = "Toutes";
const POSTS_PER_PAGE = 8;

export default function Actualites() {
  const { content: { BLOG_POSTS, IMAGES } } = useLocalizedContent();
  const { lang } = useLang();
  const posts = BLOG_POSTS || [];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(FILTER_ALL);
  const [page, setPage] = useState(1);
  const allLabel = lang==="en"?"All":"Toutes";
  const categories = useMemo(() => [allLabel, ...new Set(posts.map((p) => p.category).filter(Boolean))], [posts, allLabel]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const matchQ = !q || [p.title, p.excerpt, p.category].join(" ").toLowerCase().includes(q);
      const matchCat = category === allLabel || p.category === category;
      return matchQ && matchCat;
    });
  }, [posts, query, category, allLabel]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / POSTS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * POSTS_PER_PAGE;
  const visible = filtered.slice(start, start + POSTS_PER_PAGE);

  return (
    <>
      <InnerDoc
        title={<>{lang==="en"?"Our ":"Nos "}<em>{lang==="en"?"news":"actualités"}</em></>}
        crumbs={[{ label: lang==="en"?"News":"Actualités" }]}
        heroImage={IMAGES.heroBlog}
        lead={lang==="en" ? "Stay informed about APSI-CG projects, events and analysis." : "Restez informé des projets, événements et analyses de l'APSI-CG."}
        aside={[{href:"#liste",label:lang==="en"?"Latest news":"Dernières nouvelles"}]}
      >
        <Reveal><div className="doc-section" id="liste">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"News":"Actualités"}</p>
          <h2>{lang==="en"?"Follow our latest news":"Suivez nos dernières nouvelles"}</h2>
          <div className="act-toolbar">
            <label className="act-search"><Search size={18} />
              <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder={lang==="en"?"Search news":"Rechercher une actualité"} aria-label={lang==="en"?"Search":"Rechercher"} />
            </label>
            <div className="act-filters">
              {categories.map((cat) => (<button key={cat} className={`act-tag${category === cat ? " act-tag--active" : ""}`} onClick={() => { setCategory(cat); setPage(1); }}>{cat}</button>))}
            </div>
          </div>
          <div className="act-results-info"><strong>{filtered.length}</strong><span> {lang==="en"?"item(s)":"actualité(s)"}</span></div>
          {filtered.length === 0 ? <div className="act-empty"><h3>{lang==="en"?"No news found":"Aucune actualité trouvée"}</h3><p>{lang==="en"?"Change your search or category.":"Modifiez votre recherche ou changez de catégorie."}</p></div> : (
            <div className="act-grid">
              {visible.map((b, i) => (
                <Reveal key={b.slug || i} delay={i * 70}>
                  <article className="act-card">
                    <div className="act-card-thumb"><img src={b.img} alt={b.title} loading="lazy" /><span className="act-card-date"><Calendar size={12} /> {b.date}</span></div>
                    <div className="act-card-body">
                      <span className="act-card-cat">{b.category}</span>
                      <h3><Link to={`/blog/${b.slug}`}>{b.title}</Link></h3>
                      <Link to={`/blog/${b.slug}`} className="link-more">{lang==="en"?"Read more":"Lire la suite"} <ArrowRight size={14} /></Link>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
          {totalPages > 1 && (
            <nav className="act-pagination" aria-label="Pagination">
              <button disabled={safePage === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>← {lang==="en"?"Previous":"Précédent"}</button>
              <div className="act-pages">{Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (<button key={p} className={p === safePage ? "active" : ""} aria-current={p === safePage ? "page" : undefined} onClick={() => setPage(p)}>{p}</button>))}</div>
              <button disabled={safePage === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>{lang==="en"?"Next":"Suivant"} →</button>
            </nav>
          )}
        </div></Reveal>
      </InnerDoc>
      <Newsletter />
    </>
  );
}
