import { createContext, useContext, useEffect, useMemo, useState } from "react";

const translations = {
  fr: {
    nav: { home: "Accueil", about: "À propos", commissions: "Commissions", trainings: "Formations", team: "Notre équipe", events: "Événements", news: "Actualités", downloads: "Téléchargements", member: "Devenir membre" },
    footer: { about: "Chez APSI-CG, nous croyons que la sécurité de l'information doit être plus qu'une simple conformité - elle doit protéger vos données, votre réputation et votre croissance durable.", services: "Services", legal: "Juridique", contact: "Contact", rights: "Tous droits réservés", tagline: "Association des Professionnels de la Sécurité de l'Information du Congo", cookieMgmt: "Gestion des cookies", serviceLinks: ["Audit & conformité", "Tests d'intrusion", "Gouvernance des risques", "Formation & sensibilisation", "Réponse aux incidents"], legalLinks: ["Politique de confidentialité", "Gestion des cookies", "Mentions légales"] },
    crumbs: { home: "Accueil" },
    common: { learnMore: "En savoir plus", contactUs: "Contactez-nous", seeAll: "Voir tout", readMore: "Lire la suite", back: "Retour", send: "Envoyer le message", sending: "Envoi...", search: "Rechercher", all: "Tous", viewDetails: "Consulter les détails", previous: "Précédent", next: "Suivant", reset: "Réinitialiser", results: "résultat(s)", page: "Page", onThisPage: "Sur cette page" },
    contact: { title1: "Contactez-", title2: "nous", formTitle: "Envoyez-nous un message", formLead: "Remplissez le formulaire ci-dessous, nous vous répondrons rapidement.", name: "Nom complet *", namePh: "Votre nom", email: "E-mail *", emailPh: "vous@entreprise.cg", subject: "Sujet", subjectPh: "Choisissez un sujet.", subjectOpts: ["Demande d'audit de sécurité","Test d'intrusion (Pentest)","Formation & sensibilisation","Adhésion à l'association","Intervention d'urgence","Autre demande"], message: "Votre message *", messagePh: "Décrivez votre besoin.", consent: "J'accepte que mes données soient traitées pour répondre à ma demande.", consentNews: "Je souhaite recevoir la newsletter APSI-CG.", required: "Merci de remplir tous les champs obligatoires.", consentErr: "Le consentement au traitement de votre message est obligatoire.", ok: "Merci ! Votre message a bien été envoyé. Nous vous répondrons sous 24h.", err: "Envoi impossible pour le moment. Réessayez plus tard." },
    newsletter: { title: "Inscrivez-vous à notre newsletter", text: "Recevez nos analyses, alertes de menaces et actualités de la sécurité de l'information.", ph: "Votre adresse e-mail", btn: "S'abonner", sending: "Envoi.", consent: "J'accepte de recevoir la newsletter et les alertes (RGPD).", privacy: "Confidentialité", thanks: "Merci ! Un e-mail de confirmation vous a été envoyé.", note: "Désinscription en un clic.", required: "Une adresse e-mail est requise.", consentErr: "Le consentement est obligatoire pour recevoir la newsletter." },
    hero: { member: "Devenir membre", callUs: "Appelez-nous" },
    sections: { aboutTag: "Qui sommes-nous ?", aboutTitle: "Notre histoire, notre engagement", missionTag: "Ce qui nous anime", missionTitle: "Mission, vision et valeurs", benefitsTag: "Avantages membres", benefitsTitle: "Pourquoi rejoindre APSI-CG ?", teamTag: "Notre équipe", teamTitle: "Les visages de notre bureau exécutif", servicesTag: "Nos services", servicesTitle: "Des solutions complètes de sécurité", servicesText: "Six domaines d'expertise pour couvrir l'ensemble de vos besoins en sécurité de l'information.", methodTag: "Notre méthode", methodTitle: "Comment nous travaillons", methodText: "Une démarche structurée en trois étapes pour des résultats mesurables.", trainingsTag: "Formations", trainingsTitle: "Développez vos compétences en sécurité de l'information", trainingsText: "Des parcours concrets pour étudiants, professionnels, entreprises et institutions." },
    lang: { label: "Langue" },
    cta: { trust: "Confiance", title: "Rejoignez les 850+ entreprises qui font confiance à nos services", text: "« Transformez votre vision en un véritable succès — nous fournissons des services experts en sécurité de l'information pour aider les entreprises à croître et à optimiser leurs opérations. »", btn: "Prendre contact", alt: "Expertise en cybersécurité" },
    cookieConsent: { managerTitle: "Gestion de vos choix de cookies", managerSub: "Nous utilisons des cookies et technologies similaires pour mesurer l'audience et personnaliser la publicité. Vous pouvez choisir ce qui vous convient.", acceptAll: "Tout accepter", rejectAll: "Tout refuser", save: "Enregistrer mes choix", manage: "Gérer", alwaysOn: "Toujours activé", bannerPre: "Nous utilisons des cookies nécessaires au fonctionnement du site ainsi que des cookies de mesure d'audience et de publicité, conformément à notre ", bannerMid: " et ", bannerPost: ".", bannerLink1: "politique Cookies", bannerLink2: "confidentialité", cats: { necessary: { label: "Nécessaires", desc: "Indispensables au fonctionnement du site (navigation, cookie de consentement). Déposés sans consentement." }, analytics: { label: "Analyse & mesure", desc: "Mesurent l'audience et l'utilisation du site pour en améliorer les performances (ex: Plausible)." }, marketing: { label: "Marketing & réseaux sociaux", desc: "Utilisés pour personnaliser les contenus et les publicités, notamment sur les réseaux sociaux." } } },
  },
  en: {
    nav: { home: "Home", about: "About", commissions: "Commissions", trainings: "Training", team: "Our team", events: "Events", news: "News", downloads: "Downloads", member: "Become a member" },
    footer: { about: "At APSI-CG, we believe information security should be more than compliance - it must protect your data, reputation, and sustainable growth.", services: "Services", legal: "Legal", contact: "Contact", rights: "All rights reserved", tagline: "Association of Information Security Professionals of Congo", cookieMgmt: "Cookie settings", serviceLinks: ["Audit & compliance", "Penetration testing", "Risk governance", "Training & awareness", "Incident response"], legalLinks: ["Privacy policy", "Cookie settings", "Legal notice"] },
    crumbs: { home: "Home" },
    common: { learnMore: "Learn more", contactUs: "Contact us", seeAll: "See all", readMore: "Read more", back: "Back", send: "Send message", sending: "Sending...", search: "Search", all: "All", viewDetails: "View details", previous: "Previous", next: "Next", reset: "Reset", results: "result(s)", page: "Page", onThisPage: "On this page" },
    contact: { title1: "Contact ", title2: "us", formTitle: "Send us a message", formLead: "Fill out the form below and we will get back to you quickly.", name: "Full name *", namePh: "Your name", email: "Email *", emailPh: "you@company.cg", subject: "Subject", subjectPh: "Choose a subject.", subjectOpts: ["Security audit request","Penetration testing","Training & awareness","Membership application","Emergency response","Other request"], message: "Your message *", messagePh: "Describe your need.", consent: "I agree that my data will be processed to respond to my request.", consentNews: "I want to receive the APSI-CG newsletter.", required: "Please fill in all required fields.", consentErr: "Consent to process your message is required.", ok: "Thank you! Your message has been sent. We will reply within 24 hours.", err: "Unable to send right now. Please try again later." },
    newsletter: { title: "Subscribe to our newsletter", text: "Get our insights, threat alerts, and information security news.", ph: "Your email address", btn: "Subscribe", sending: "Sending.", consent: "I agree to receive the newsletter and alerts (GDPR).", privacy: "Privacy", thanks: "Thank you! A confirmation email has been sent to you.", note: "Unsubscribe in one click.", required: "An email address is required.", consentErr: "Consent is required to receive the newsletter." },
    hero: { member: "Become a member", callUs: "Call us" },
    sections: { aboutTag: "Who we are", aboutTitle: "Our story, our commitment", missionTag: "What drives us", missionTitle: "Mission, vision and values", benefitsTag: "Member benefits", benefitsTitle: "Why join APSI-CG?", teamTag: "Our team", teamTitle: "The faces of our executive board", servicesTag: "Our services", servicesTitle: "Complete security solutions", servicesText: "Six areas of expertise covering all your information security needs.", methodTag: "Our method", methodTitle: "How we work", methodText: "A structured three-step approach for measurable results.", trainingsTag: "Training", trainingsTitle: "Build your information security skills", trainingsText: "Practical paths for students, professionals, companies and institutions." },
    lang: { label: "Language" },
    cta: { trust: "Trust", title: "Join the 850+ companies that trust our services", text: "Transform your vision into real success — we provide expert information security services to help businesses grow and optimize their operations.", btn: "Get in touch", alt: "Cybersecurity expertise" },
    cookieConsent: { managerTitle: "Manage your cookie choices", managerSub: "We use cookies and similar technologies to measure audience and personalize advertising. You can choose what works for you.", acceptAll: "Accept all", rejectAll: "Reject all", save: "Save my choices", manage: "Manage", alwaysOn: "Always active", bannerPre: "We use cookies necessary for the site to function as well as audience measurement and advertising cookies, in accordance with our ", bannerMid: " and ", bannerPost: ".", bannerLink1: "cookie policy", bannerLink2: "privacy policy", cats: { necessary: { label: "Necessary", desc: "Essential for the site to function (navigation, consent cookie). Deposited without consent." }, analytics: { label: "Analytics & measurement", desc: "Measure audience and site usage to improve performance (e.g. Plausible)." }, marketing: { label: "Marketing & social media", desc: "Used to personalize content and advertising, notably on social media." } } },
  },
};

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem("apsi-lang") || "fr"; } catch { return "fr"; }
  });
  useEffect(() => {
    try { localStorage.setItem("apsi-lang", lang); } catch {}
    document.documentElement.lang = lang;
  }, [lang]);
  const value = useMemo(() => {
    const dict = translations[lang] || translations.fr;
    const t = (path) => {
      const resolved = path.split(".").reduce((o, k) => (o && o[k] != null ? o[k] : null), dict);
      if (resolved == null) {
        if (import.meta.env.DEV) console.warn(`[i18n] missing key: ${path} (${lang})`);
        return path;
      }
      return resolved;
    };
    const pick = (fr, en) => (lang === "en" ? (en ?? fr) : fr);
    return { lang, setLang, t, pick, toggle: () => setLang((l) => (l === "fr" ? "en" : "fr")) };
  }, [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within <LangProvider>");
  return ctx;
}
