import { Link } from "react-router-dom";
import { Facebook, Twitter, Linkedin, Instagram, Mail, Phone, MapPin, ShieldCheck } from "lucide-react";
import Logo from "./Logo";
import { useContent } from "../context/ContentContext";
import { useLang } from "../context/LangContext";

export default function Footer() {
  const { content: { COMPANY } } = useContent();
  const { t } = useLang();
  const serviceLinks = t("footer.serviceLinks");
  const legalLinks = t("footer.legalLinks");
  const legalPaths = ["/politique-confidentialite", "/cookies", "/mentions-legales"];

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-about">
            <Logo />
            <p>{t("footer.about")}</p>
            <div className="socials">
              <a href="#" aria-label="Facebook"><Facebook size={14} /></a>
              <a href="#" aria-label="Twitter"><Twitter size={14} /></a>
              <a href="#" aria-label="LinkedIn"><Linkedin size={14} /></a>
              <a href="#" aria-label="Instagram"><Instagram size={14} /></a>
            </div>
          </div>
          <div>
            <h4>{t("footer.services")}</h4>
            <ul className="footer-links">
              {serviceLinks.map((l, i) => (<li key={i}><Link to="/services">{l}</Link></li>))}
            </ul>
          </div>
          <div>
            <h4>{t("footer.legal")}</h4>
            <ul className="footer-links">
              {legalLinks.map((l, i) => (<li key={i}><Link to={legalPaths[i]}>{l}</Link></li>))}
              <li>
                <button type="button" className="footer-cookie-btn" onClick={() => window.dispatchEvent(new Event("open-cookie-manager"))}>{t("footer.cookieMgmt")}</button>
              </li>
            </ul>
          </div>
          <div>
            <h4>{t("footer.contact")}</h4>
            <ul className="footer-contact">
              <li><Mail size={17} /><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></li>
              <li><Phone size={17} /><a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`}>{COMPANY.phone}</a></li>
              <li><MapPin size={17} /><span>{COMPANY.address}<br />{COMPANY.city}</span></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} <b>APSI-CG</b> - {t("footer.rights")}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <ShieldCheck size={14} style={{ color: "var(--lime-400)" }} /> {t("footer.tagline")}
          </span>
        </div>
      </div>
    </footer>
  );
}
