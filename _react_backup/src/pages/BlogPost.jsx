import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Share2, User, Mail, MessageSquare, Send, Clock, Tag, CheckCircle2 } from "lucide-react";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import Newsletter from "../components/Newsletter";
import { getBlogPost } from "../lib/api";
import { useLocalizedContent } from "../context/ContentContext";
import { useLang } from "../context/LangContext";

const INITIAL_COMMENT = { name: "", email: "", message: "" };

export default function BlogPost() {
  const { slug } = useParams();
  const { content: { IMAGES, BLOG_POSTS } } = useLocalizedContent();
  const { lang } = useLang();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [comment, setComment] = useState(INITIAL_COMMENT);
  const [comments, setComments] = useState([]);
  const [commentStatus, setCommentStatus] = useState({ type: "", msg: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true; setLoading(true); setError("");
    getBlogPost(slug)
      .then((data) => { if (!mounted) return; setPost(data); setComments(JSON.parse(localStorage.getItem(`apsi-blog-comments-${slug}`) || "[]")); })
      .catch(() => {
        if (!mounted) return;
        const fallback = (BLOG_POSTS || []).find((p) => p.slug === slug);
        if (fallback) { setPost({ ...fallback, body: "", image: fallback.img || fallback.image || "" }); setComments(JSON.parse(localStorage.getItem(`apsi-blog-comments-${slug}`) || "[]")); }
        else setError(lang==="en"?"Article not found or unavailable.":"Article introuvable ou indisponible.");
      })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [slug, lang, BLOG_POSTS]);

  const updateComment = (field, value) => setComment((c) => ({ ...c, [field]: value }));
  const submitComment = (e) => {
    e.preventDefault();
    if (!comment.name.trim() || !comment.email.trim() || !comment.message.trim()) { setCommentStatus({ type: "err", msg: lang==="en"?"All fields are required.":"Tous les champs sont requis." }); return; }
    setSubmitting(true);
    setTimeout(() => {
      const newComment = { ...comment, date: new Date().toLocaleDateString(lang==="en"?"en-GB":"fr-FR", { day: "numeric", month: "long", year: "numeric" }), id: Date.now() };
      const updated = [newComment, ...comments]; setComments(updated); localStorage.setItem(`apsi-blog-comments-${slug}`, JSON.stringify(updated));
      setComment(INITIAL_COMMENT); setCommentStatus({ type: "ok", msg: lang==="en"?"Your comment has been posted.":"Votre commentaire a été publié." }); setSubmitting(false);
    }, 600);
  };

  if (loading) return <InnerDoc title={<>{lang==="en"?"Loading...":"Chargement..."}</>} crumbs={[{ label: "Blog", path: "/blog" }, { label: lang==="en"?"Article":"Article" }]} heroImage={IMAGES.heroBlog} aside={[]}><div className="doc-section"><p>{lang==="en"?"Loading article...":"Chargement de l'article..."}</p></div></InnerDoc>;
  if (error || !post) return <InnerDoc title={<>{lang==="en"?"Article ":"Article "}<em>{lang==="en"?"not found":"introuvable"}</em></>} crumbs={[{ label: "Blog", path: "/blog" }, { label: lang==="en"?"Not found":"Introuvable" }]} heroImage={IMAGES.heroBlog} aside={[]} cta={{ text: lang==="en"?"Back to the blog.":"Retour au blog.", to:"/blog", label: lang==="en"?"Back to blog":"Retour au blog" }}><div className="doc-section"><p>{error || (lang==="en"?"This article does not exist.":"Cet article n'existe pas ou n'est plus publié.")}</p></div></InnerDoc>;

  return (
    <>
      <InnerDoc
        title={<span style={{ fontSize: "clamp(28px,4vw,46px)", lineHeight: 1.15 }}>{post.title}</span>}
        crumbs={[{ label: "Blog", path: "/blog" }, { label: post.category || "Article" }]}
        heroImage={post.image || IMAGES.heroBlog}
        aside={[{href:"#article",label:lang==="en"?"Article":"Article"},{href:"#commentaires",label:lang==="en"?"Comments":"Commentaires"}]}
      >
        <Reveal><div className="doc-section" id="article">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}><Calendar size={13} style={{verticalAlign:-2, marginRight:6}}/>{post.date}{post.category ? ` · ${post.category}` : ""}</p>
          {post.excerpt && <p className="doc-lead" style={{marginTop:10}}>{post.excerpt}</p>}
          <div className="bp-body">
            {(post.body || "").split("\n").filter(Boolean).length > 0
              ? (post.body || "").split("\n").filter(Boolean).map((para, i) => <p key={i}>{para}</p>)
              : <div className="bp-empty-body"><Tag size={20} strokeWidth={1.6} /><p>{lang==="en"?"This article has no content yet.":"Cet article n'a pas encore de contenu rédigé."}</p></div>}
          </div>
          <div className="bp-actions" style={{marginTop:24}}>
            <Link to="/blog" className="btn btn--outline btn--sm"><span className="btn-inner"><ArrowLeft size={15} /> {lang==="en"?"Back":"Retour"}</span></Link>
            <button className="btn btn--outline btn--sm" onClick={() => { if (navigator.share) { navigator.share({ title: post.title, url: window.location.href }); } else { navigator.clipboard.writeText(window.location.href); setCommentStatus({ type: "ok", msg: lang==="en"?"Link copied!":"Lien copié !" }); setTimeout(() => setCommentStatus({ type: "", msg: "" }), 2000); } }}>
              <span className="btn-inner"><Share2 size={15} /> {lang==="en"?"Share":"Partager"}</span>
            </button>
          </div>
        </div></Reveal>

        <Reveal delay={100}><div className="doc-section" id="commentaires">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"Comments":"Commentaires"}</p>
          <h2>{lang==="en"?"Leave a comment":"Laissez un commentaire"}</h2>
          {commentStatus.msg && <div className={`form-status ${commentStatus.type === "ok" ? "form-status--ok" : "form-status--err"}`}>{commentStatus.type === "ok" && <CheckCircle2 size={16} style={{ marginRight: 8, verticalAlign: -3 }} />}{commentStatus.msg}</div>}
          <form className="bp-comment-form" onSubmit={submitComment}>
            <div className="form-row">
              <div className="form-group"><label htmlFor="c-name"><User size={14} /> {lang==="en"?"Full name":"Nom complet"}</label><input id="c-name" type="text" value={comment.name} onChange={(e) => updateComment("name", e.target.value)} required /></div>
              <div className="form-group"><label htmlFor="c-email"><Mail size={14} /> Email</label><input id="c-email" type="email" value={comment.email} onChange={(e) => updateComment("email", e.target.value)} required /></div>
            </div>
            <div className="form-group"><label htmlFor="c-msg"><MessageSquare size={14} /> {lang==="en"?"Your comment":"Votre commentaire"}</label><textarea id="c-msg" rows={5} value={comment.message} onChange={(e) => updateComment("message", e.target.value)} required /></div>
            <button type="submit" className="btn btn--teal btn--sm" disabled={submitting}><span className="btn-inner">{submitting ? (lang==="en"?"Sending...":"Envoi...") : (lang==="en"?"Post comment":"Publier le commentaire")}</span><span className="btn-arrow"><Send size={15} /></span></button>
          </form>
          {comments.length > 0 && <div style={{marginTop:24, display:"grid", gap:14}}>{comments.map((c)=> (<div key={c.id} className="doc-card"><p style={{fontSize:13, color:"var(--muted)", marginBottom:6}}><strong style={{color:"var(--teal-900)"}}>{c.name}</strong> · {c.date}</p><p style={{margin:0}}>{c.message}</p></div>))}</div>}
        </div></Reveal>
      </InnerDoc>
      <Newsletter />
    </>
  );
}
