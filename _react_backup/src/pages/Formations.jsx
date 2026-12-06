import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal";
import InnerDoc from "../components/InnerDoc";
import CtaSection from "../components/CtaSection";
import Newsletter from "../components/Newsletter";
import { getTrainings } from "../lib/api";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, Filter, Search } from "lucide-react";
import { FALLBACK_CATALOG, FILTER_ALL, TRAININGS_PER_PAGE, normalizeTraining, trainingKey, uniqueValues } from "../data/trainingCatalog";
import { useLang } from "../context/LangContext";

export default function Formations() {
  const { lang } = useLang();
  const [trainings, setTrainings] = useState(FALLBACK_CATALOG);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(FILTER_ALL);
  const [level, setLevel] = useState(FILTER_ALL);
  const [format, setFormat] = useState(FILTER_ALL);
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    getTrainings()
      .then((rows) => { if (!mounted) return; setTrainings(Array.isArray(rows) ? rows.map(normalizeTraining) : []); setStatus({ type: "", message: "" }); })
      .catch(() => { if (!mounted) return; setTrainings(FALLBACK_CATALOG); setStatus({ type: "warning", message: lang==="en"?"Local catalog shown: database unreachable.":"Catalogue local affiché : la base de données n'est pas joignable." }); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [lang]);

  const categories = useMemo(() => uniqueValues(trainings, "category"), [trainings]);
  const levels = useMemo(() => uniqueValues(trainings, "level"), [trainings]);
  const formats = useMemo(() => uniqueValues(trainings, "format"), [trainings]);
  const filteredTrainings = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return trainings.filter((training) => {
      const matchesQuery = !normalizedQuery || [training.title, training.category, training.text].join(" ").toLowerCase().includes(normalizedQuery);
      return matchesQuery && (category === FILTER_ALL || training.category === category) && (level === FILTER_ALL || training.level === level) && (format === FILTER_ALL || training.format === format);
    });
  }, [category, format, level, query, trainings]);
  const totalPages = Math.max(1, Math.ceil(filteredTrainings.length / TRAININGS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * TRAININGS_PER_PAGE;
  const visibleTrainings = filteredTrainings.slice(pageStart, pageStart + TRAININGS_PER_PAGE);
  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, index) => index + 1), [totalPages]);
  useEffect(() => { setCurrentPage(1); }, [category, format, level, query]);
  useEffect(() => { setCurrentPage((page) => Math.min(page, totalPages)); }, [totalPages]);
  const resetFilters = () => { setQuery(""); setCategory(FILTER_ALL); setLevel(FILTER_ALL); setFormat(FILTER_ALL); };

  return (
    <>
      <InnerDoc
        title={<>{lang==="en"?"Our ":"Nos "}<em>{lang==="en"?"training":"formations"}</em></>}
        crumbs={[{ label: lang==="en"?"Training":"Formations" }]}
        heroImage={`${import.meta.env.BASE_URL}formations-header-watermark.png`}
        lead={lang==="en" ? "Practical learning paths for students, professionals, companies and institutions to build information security skills." : "Des parcours concrets pour étudiants, professionnels, entreprises et institutions afin de développer les compétences en sécurité de l'information."}
        aside={[{href:"#catalogue",label:lang==="en"?"Catalog":"Catalogue"},{href:"#inscription",label:lang==="en"?"Registration":"Inscription"}]}
        cta={{ text: lang==="en"?"Need a tailored training for your team?":"Besoin d'une formation adaptée à votre équipe ?", to:"/contact", label: lang==="en"?"Contact us":"Nous contacter" }}
      >
        <Reveal><div className="doc-section" id="catalogue">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"Training":"Formations"}</p>
          <h2>{lang==="en"?"Build your information security skills":"Développez vos compétences en sécurité de l'information"}</h2>
          <div className="training-toolbar">
            <label className="training-search"><Search size={18} />
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={lang==="en"?"Search a training":"Rechercher une formation"} aria-label="Search" />
            </label>
            <div className="training-filters" aria-label="Filters">
              <label><span>{lang==="en"?"Category":"Catégorie"}</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
              <label><span>{lang==="en"?"Level":"Niveau"}</span><select value={level} onChange={(event) => setLevel(event.target.value)}>{levels.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
              <label><span>Format</span><select value={format} onChange={(event) => setFormat(event.target.value)}>{formats.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
              <button type="button" className="training-reset" onClick={resetFilters}><Filter size={16} />{lang==="en"?"Reset":"Réinitialiser"}</button>
            </div>
          </div>

          <div className="training-results" style={{marginTop:16}}>
            <strong>{filteredTrainings.length}</strong>
            <span> {lang==="en"?"training(s) available":"formation(s) disponible(s)"}{loading ? (lang==="en"?" · loading":" · chargement") : ""}</span>
            {filteredTrainings.length > 0 && <small>{pageStart + 1}-{Math.min(pageStart + TRAININGS_PER_PAGE, filteredTrainings.length)} {lang==="en"?"shown":"affichées"}</small>}
          </div>
          {status.message && <div className={`training-status${status.type === "warning" ? " training-status--warning" : ""}`}>{status.message}</div>}

          {filteredTrainings.length === 0 ? (
            <div className="training-empty"><h3>{lang==="en"?"No training found":"Aucune formation trouvée"}</h3><p>{lang==="en"?"Adjust filters to see more results.":"Modifiez les filtres pour afficher d'autres parcours."}</p></div>
          ) : (
            <>
              <div className="training-grid">
                {visibleTrainings.map((training) => { const TrainingIcon = training.icon; return (
                  <article className="training-card" key={trainingKey(training)}>
                    <div className="training-card-head"><span className="feature-icon"><TrainingIcon size={27} strokeWidth={1.8} /></span><span className="training-category">{training.category}</span></div>
                    <h3>{training.title}</h3>
                    <p>{training.text}</p>
                    <div className="training-meta"><span><Clock size={15} /> {training.duration}</span><span><CalendarDays size={15} /> {training.nextSession}</span></div>
                    <div className="training-tags"><span>{training.level}</span><span>{training.format}</span></div>
                    <Link className="training-choose" to={`/formations/${training.slug}`}>{lang==="en"?"View details":"Consulter les détails"} <ChevronRight size={15} /></Link>
                  </article>
                ); })}
              </div>
              {totalPages > 1 && (
                <nav className="training-pagination" aria-label="Pagination">
                  <button type="button" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={safeCurrentPage === 1}><ChevronLeft size={16} />{lang==="en"?"Previous":"Précédent"}</button>
                  <div className="training-pages">{pageNumbers.map((pnum) => (<button type="button" key={pnum} className={pnum === safeCurrentPage ? "active" : ""} aria-current={pnum === safeCurrentPage ? "page" : undefined} onClick={() => setCurrentPage(pnum)}>{pnum}</button>))}</div>
                  <button type="button" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={safeCurrentPage === totalPages}>{lang==="en"?"Next":"Suivant"}<ChevronRight size={16} /></button>
                </nav>
              )}
            </>
          )}
        </div></Reveal>
        <Reveal><div className="doc-section" id="inscription">
          <p className="crumbs-label" style={{color:"var(--text-light)"}}>{lang==="en"?"Registration":"Inscription"}</p>
          <h2>{lang==="en"?"How to register":"Comment s'inscrire"}</h2>
          <p>{lang==="en" ? "Open a training to view its full program and submit your registration request online." : "Ouvrez une formation pour consulter son programme complet et déposer votre demande d'inscription en ligne."}</p>
        </div></Reveal>
      </InnerDoc>
      <CtaSection />
      <Newsletter />
    </>
  );
}
