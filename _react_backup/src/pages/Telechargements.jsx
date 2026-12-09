import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Lock, Search } from "lucide-react";
import * as LucideIcons from "lucide-react";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import CtaSection from "../components/CtaSection";
import Newsletter from "../components/Newsletter";
import { useLocalizedContent } from "../context/ContentContext";
import { getDownloads, verifyMember, downloadFileBlob } from "../lib/api";
import { useLang } from "../context/LangContext";

const FILTER_ALL = "Tous";
function getIcon(name) { return LucideIcons[name] || LucideIcons.FileText; }
function formatSize(bytes) { if (!bytes) return ""; if (bytes < 1024) return bytes + " o"; if (bytes < 1048576) return (bytes / 1024).toFixed(0) + " Ko"; return (bytes / 1048576).toFixed(1) + " Mo"; }

export default function Telechargements() {
  const { content: { DOWNLOADS, IMAGES } } = useLocalizedContent();
  const { lang } = useLang();
  const [apiDownloads, setApiDownloads] = useState(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(FILTER_ALL);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDoc, setModalDoc] = useState(null);
  const [memberCode, setMemberCode] = useState("");
  const [verifiedMember, setVerifiedMember] = useState(null);
  const [verifyError, setVerifyError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const codeRef = useRef(null);

  useEffect(() => { getDownloads().then((data) => { if (Array.isArray(data) && data.length > 0) setApiDownloads(data); }).catch(() => {}); }, []);
  useEffect(() => { const saved = sessionStorage.getItem("apsi_member_code"); if (saved) { setMemberCode(saved); verifyMember(saved).then((res) => { if (res.valid) setVerifiedMember(res.member); }).catch(() => {}); } }, []);

  const downloads = useMemo(() => (apiDownloads ? apiDownloads.map((d) => ({ ...d, IconComp: getIcon(d.icon) })) : (DOWNLOADS || []).map((d) => ({ ...d, IconComp: d.icon || LucideIcons.FileText }))), [apiDownloads, DOWNLOADS]);
  const categories = useMemo(() => [FILTER_ALL, ...[...new Set(downloads.map((d) => d.category).filter(Boolean))]], [downloads]);
  const filtered = downloads.filter((d) => {
    const matchesQuery = !query.trim() || [d.title, d.description, d.category].join(" ").toLowerCase().includes(query.trim().toLowerCase());
    const matchesCat = category === FILTER_ALL || d.category === category;
    return matchesQuery && matchesCat;
  });

  function openModal(doc) { if (verifiedMember) { handleDownload(doc); return; } setModalDoc(doc); setModalOpen(true); setVerifyError(""); setTimeout(() => codeRef.current?.focus(), 100); }
  async function handleVerify(e) { e.preventDefault(); if (!memberCode.trim()) return; setVerifying(true); setVerifyError(""); try { const res = await verifyMember(memberCode.trim()); if (res.valid) { setVerifiedMember(res.member); sessionStorage.setItem("apsi_member_code", memberCode.trim()); setModalOpen(false); if (modalDoc) handleDownload(modalDoc); } else { setVerifyError(res.error || (lang==="en"?"Invalid code":"Code invalide")); } } catch { setVerifyError(lang==="en"?"Verification error":"Erreur de vérification"); } finally { setVerifying(false); } }
  async function handleDownload(doc) { setDownloading(true); try { const res = await downloadFileBlob(doc.id, memberCode || undefined); const blob = await res.blob(); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = doc.file_name || doc.title || "document"; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url); } catch (err) { alert(err.message || (lang==="en"?"Download error":"Erreur de téléchargement")); } finally { setDownloading(false); } }

  return (
    <>
      <InnerDoc
        title={<>{lang==="en"?"Our ":"Nos "}<em>{lang==="en"?"downloads":"téléchargements"}</em></>}
        crumbs={[{ label: lang==="en"?"Downloads":"Téléchargements" }]}
        heroImage={IMAGES.heroTelechargements}
        lead={lang==="en" ? "Access APSI-CG statutes, guides, forms and resources to strengthen your digital security." : "Accédez aux statuts, guides, formulaires et ressources de l'APSI-CG pour renforcer votre sécurité numérique."}
        aside={[{href:"#documents",label:lang==="en"?"Documents":"Documents"}]}
      >
        <Reveal><div className="doc-section" id="documents">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"Resources":"Ressources"}</p>
          <h2>{lang==="en"?"Download our documents":"Téléchargez nos documents"}</h2>
          {verifiedMember && (
            <div className="dl-member-bar"><span>{lang==="en"?"Signed-in member:":"Membre connecté :"} <strong>{verifiedMember.first_name} {verifiedMember.last_name}</strong></span><button onClick={() => { setVerifiedMember(null); setMemberCode(""); sessionStorage.removeItem("apsi_member_code"); }}>{lang==="en"?"Sign out":"Déconnexion"}</button></div>
          )}
          <div className="dl-toolbar">
            <label className="dl-search"><Search size={18} /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={lang==="en"?"Search a document":"Rechercher un document"} aria-label={lang==="en"?"Search":"Rechercher"} /></label>
            <div className="dl-filters">{categories.map((cat) => (<button key={cat} className={`dl-tag${category === cat ? " dl-tag--active" : ""}`} onClick={() => setCategory(cat)}>{cat}</button>))}</div>
          </div>
          <div className="dl-grid">
            {filtered.length === 0 ? <div className="dl-empty"><h3>{lang==="en"?"No document found":"Aucun document trouvé"}</h3><p>{lang==="en"?"Change your search or category.":"Modifiez votre recherche ou changez de catégorie."}</p></div> : filtered.map((d, i) => {
              const IconComp = d.IconComp; const isRestricted = d.restricted === 1;
              return (
                <div className={`dl-card${isRestricted ? " dl-card--restricted" : ""}`} key={d.id || i}>
                  <div className="dl-card-icon"><IconComp size={28} strokeWidth={1.8} /></div>
                  <div className="dl-card-body">
                    <div className="dl-card-header"><span className="dl-card-cat">{d.category}</span>{isRestricted && <span className="dl-card-badge"><Lock size={11} /> {lang==="en"?"Members":"Membres"}</span>}</div>
                    <h3>{d.title}</h3><p>{d.description}</p>
                  </div>
                  <div className="dl-card-foot"><span className="dl-card-size">{formatSize(d.file_size)}</span>
                    <button className={`btn btn--sm${isRestricted && !verifiedMember ? " btn--outline" : ""}`} onClick={() => isRestricted ? openModal(d) : handleDownload(d)} disabled={downloading}><Download size={15} /> {lang==="en"?"Download":"Télécharger"}</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div></Reveal>
      </InnerDoc>

      {modalOpen && (
        <div className="dl-modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="dl-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{lang==="en"?"Members-only document":"Document réservé aux membres"}</h3>
            <p>{lang==="en"?"Enter your member code to access this document.":"Entrez votre code membre pour accéder à ce document."}</p>
            <form onSubmit={handleVerify}>
              <input ref={codeRef} type="text" value={memberCode} onChange={(e) => setMemberCode(e.target.value)} placeholder={lang==="en"?"Member code":"Code membre"} />
              {verifyError && <p className="dl-modal-error">{verifyError}</p>}
              <div className="dl-modal-actions">
                <button type="button" className="btn btn--sm btn--outline" onClick={() => setModalOpen(false)}>{lang==="en"?"Cancel":"Annuler"}</button>
                <button type="submit" className="btn btn--sm" disabled={verifying}>{verifying ? (lang==="en"?"Checking...":"Vérification...") : (lang==="en"?"Verify":"Vérifier")}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      <CtaSection />
      <Newsletter />
    </>
  );
}
