import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, ArrowRight, ChevronDown } from "lucide-react";
import Logo from "./Logo";
import { useLang } from "../context/LangContext";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const location = useLocation();
  const { lang, setLang, t } = useLang();

  const menu = [
    { label: t("nav.home"), path: "/" },
    { label: t("nav.about"), path: "/a-propos" },
    {
      label: t("nav.commissions"),
      path: "/commissions",
      children: [
        { label: lang === "en" ? "Training and certifications" : "Formations et certifications", path: "/commissions#formations-certifications" },
        { label: lang === "en" ? "Monitoring and research" : "Veille et Recherches", path: "/commissions#veille-recherches" },
        { label: lang === "en" ? "Advocacy and institutional relations" : "Plaidoyer et relations institutionnelles", path: "/commissions#plaidoyer-institutionnel" },
        { label: lang === "en" ? "Innovation and projects" : "Innovation et projets", path: "/commissions#innovation-projets" },
        { label: lang === "en" ? "Litigation and compliance" : "Contentieux et Conformité", path: "/commissions#contentieux-conformite" },
        { label: lang === "en" ? "Communication and media" : "Communication et Médias", path: "/commissions#communication-medias" },
      ],
    },
    { label: t("nav.trainings"), path: "/formations" },
    { label: t("nav.team"), path: "/equipe" },
    { label: t("nav.events"), path: "/evenements" },
    { label: t("nav.news"), path: "/blog" },
    { label: t("nav.downloads"), path: "/telechargements" },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); setDrop(false); }, [location.pathname]);

  return (
    <>
      <header className={`header navbar ${scrolled ? "navbar--scrolled" : ""}`}>
        <div className="container nav">
          <Logo />
          <nav aria-label="Navigation principale">
            <ul className={`nav-links ${open ? "open" : ""}`}>
              {menu.map((link, i) => (
                <li key={i}
                  onMouseEnter={() => link.children && setDrop(true)}
                  onMouseLeave={() => link.children && setDrop(false)}>
                  <NavLink
                    to={link.path}
                    end
                    className={({ isActive }) => `nav-link ${link.children ? "dropdown-parent" : ""} ${isActive ? "active" : ""}`}
                    onClick={() => link.children && setDrop(!drop)}
                  >
                    {link.label}
                    {link.children && <ChevronDown size={14} />}
                  </NavLink>
                  {link.children && (
                    <ul className={`dropdown ${drop ? "open" : ""}`}>
                      {link.children.map((child, j) => (
                        <li key={j}><Link to={child.path}>{child.label}</Link></li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="nav-cta">
            <div className="lang-switch" aria-label={t("lang.label")}>
              <button type="button" className={`lang-btn ${lang === "fr" ? "is-active" : ""}`} onClick={() => setLang("fr")}>FR</button>
              <span className="lang-sep">/</span>
              <button type="button" className={`lang-btn ${lang === "en" ? "is-active" : ""}`} onClick={() => setLang("en")}>EN</button>
            </div>
            <Link to="/connexion" className="nav-login">Connexion</Link>
            <Link to="/devenir-membre" className="btn btn--sm btn--member">
              <span className="btn-inner">{t("nav.member")}</span>
              <span className="btn-arrow"><ArrowRight size={16} /></span>
            </Link>
            <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
