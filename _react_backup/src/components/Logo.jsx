import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext";

export default function Logo({ light = true }) {
  const { lang } = useLang();
  return (
    <Link to="/" className="logo logo--img" aria-label={lang === "en" ? "APSI-CG - Home" : "APSI-CG - Accueil"}>
      <img src={`${import.meta.env.BASE_URL}logo.png`} alt={lang === "en" ? "APSI-CG - Association of Information Security Professionals of Congo" : "APSI-CG - Association des Professionnels de la Sécurité de l'Information du Congo"} />
    </Link>
  );
}
