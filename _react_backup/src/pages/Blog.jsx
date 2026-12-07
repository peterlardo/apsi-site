import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar } from "lucide-react";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import Newsletter from "../components/Newsletter";
import { useLocalizedContent } from "../context/ContentContext";
import { getSiteContent } from "../lib/api";
import { useLang } from "../context/LangContext";

const trunc = (s, n = 20) => { if (!s) return ""; const w = s.split(/\s+/); return w.length <= n ? s : w.slice(0, n).join(" ") + "."; };

export default function Blog() {
  const { content: { BLOG_POSTS, IMAGES } } = useLocalizedContent();
  const { lang } = useLang();
  const [apiPosts, setApiPosts] = useState(null);
  useEffect(() => { getSiteContent().then((data) => { if (data && Array.isArray(data.blog) && data.blog.length > 0) setApiPosts(data.blog); }).catch(() => {}); }, []);
  const posts = apiPosts || BLOG_POSTS || [];
  return (
    <>
      <InnerDoc
        title={<>{lang==="en"?"Our ":"Notre "}<em>blog</em></>}
        crumbs={[{ label: "Blog" }]}
        heroImage={IMAGES.heroBlog}
        lead={lang==="en" ? "Expert articles on cybersecurity, regulation and best practices." : "Des articles d'experts sur la cybersécurité, la réglementation et les bonnes pratiques."}
        aside={[{href:"#articles",label:lang==="en"?"Latest articles":"Derniers articles"}]}
      >
        <Reveal><div className="doc-section" id="articles">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"News & insights":"Actualités & analyses"}</p>
          <h2>{lang==="en"?"Read our latest news":"Lisez nos dernières actualités"}</h2>
          <div className="blog-grid" style={{marginTop:24}}>
            {posts.map((b, i) => (
              <Reveal key={i} delay={i * 100}>
                <article className="blog-card">
                  <div className="blog-thumb"><img src={b.image || b.img} alt={b.title} loading="lazy" /><span className="blog-meta"><Calendar size={11} style={{ verticalAlign: -1, marginRight: 4 }} />{b.date}</span></div>
                  <div className="blog-body">
                    <span className="blog-cat">{b.category}</span>
                    <h3><Link to={`/blog/${b.slug}`}>{b.title}</Link></h3>
                    <p>{trunc(b.excerpt)}</p>
                    <Link to={`/blog/${b.slug}`} className="link-more" style={{ marginTop: 16 }}>{lang==="en"?"Read article":"Lire l'article"} <ArrowRight size={15} /></Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div></Reveal>
      </InnerDoc>
      <Newsletter />
    </>
  );
}
