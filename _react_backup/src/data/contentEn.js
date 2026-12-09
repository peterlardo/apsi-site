// Overlay anglais des sections de contenu publiques.
// Règles : tableaux = remplacement complet (même longueur/ordre que le FR) ;
// objets = champs texte seuls (jamais slides, jamais de chemins image) ;
// icônes = noms de chaînes résolus par getIcon() après overlay
// (sauf DOWNLOADS : composants lucide directs, comme dans content.js).
// SOURCE FR : réponse live GET /api/content ; HERO/DOWNLOADS/TEAM/EXTRA_TEAM
// = src/data/content.js (sections absentes de l'API ou LOCAL_ONLY).
import { ScrollText, FileText, Shield, FileCheck, BookOpen, File } from "lucide-react";

export const CONTENT_EN = {
  HERO: {
    title1: "Prevent",
    title2: "Protect",
    title3: "Strengthen",
    subtitle: "the Congolese Cyberspace",
    description:
      "APSI Congo was born because information security professionals refused to stay silent in the face of digital risks.",
    ctaText: "Become a member",
  },
  FEATURES: [
    {
      icon: "GraduationCap",
      title: "Training and certification",
      text: "Skills-building programs and support toward recognized professional certifications.",
    },
    {
      icon: "Search",
      title: "Threat intelligence and research",
      text: "Monitoring emerging vulnerabilities and sharing the latest research among experts.",
    },
    {
      icon: "Landmark",
      title: "Advocacy and institutional relations",
      text: "Dialogue with public and private institutions to structure national cybersecurity.",
    },
    {
      icon: "Rocket",
      title: "Innovation and projects",
      text: "Design and delivery of innovative projects serving the digital security of Congo.",
    },
    {
      icon: "Scale",
      title: "Compliance and legal",
      text: "Regulatory watch (ISO 27001, NIS2, GDPR) and support for organizations in achieving compliance.",
    },
    {
      icon: "Megaphone",
      title: "Communication and media",
      text: "Awareness campaigns and media outreach to inform the public about digital risks.",
    },
  ],
  SERVICES: [
    {
      icon: "ShieldCheck",
      title: "Security audit & compliance",
      text: "Mapping your risks and achieving compliance with international standards.",
      points: ["ISO 27001 & NIS2", "GDPR & data protection", "Prioritized action plan"],
    },
    {
      icon: "Bug",
      title: "Penetration testing",
      text: "Controlled attack simulations on your infrastructure, applications and networks.",
      points: ["Internal & external pentest", "Web application testing", "Detailed report and remediation"],
    },
    {
      icon: "ScrollText",
      title: "Governance & risk management",
      text: "Structuring your cybersecurity governance and driving risk.",
      points: ["On-demand CISO", "Policies & procedures", "Risk dashboards"],
    },
    {
      icon: "GraduationCap",
      title: "Training & awareness",
      text: "Build a lasting security culture within your organization.",
      points: ["Employee awareness", "Certifications (CEH, ISO)", "Simulated phishing"],
    },
    {
      icon: "Siren",
      title: "Incident response & SOC",
      text: "Rapid detection, analysis and resolution of security incidents.",
      points: ["24/7 response", "Forensic analysis", "Security monitoring (SOC)"],
    },
    {
      icon: "CloudCog",
      title: "Cloud security & DevSecOps",
      text: "Securing your cloud environments and integrating security into the DevOps cycle.",
      points: ["Azure, AWS & GCP", "Secure CI/CD", "Container security"],
    },
  ],
  PROCESS: [
    {
      icon: "FileSearch",
      title: "Assess your exposure",
      text: "Analyze your context, gather your needs and identify your weaknesses.",
      points: ["Initial consultation", "Requirements gathering"],
    },
    {
      icon: "LineChart",
      title: "Plan the strategy",
      text: "Craft tailored strategies for lasting security growth.",
      points: ["Current-state analysis", "Personalized roadmap"],
    },
    {
      icon: "Rocket",
      title: "Deploy & optimize",
      text: "Implement solutions and continuously improve your security performance.",
      points: ["Rollout of measures", "Ongoing monitoring & optimization"],
    },
  ],
  WHY_CHOOSE: [
    {
      icon: "Users",
      title: "Certified professional team",
      text: "Certified experts (CISSP, CEH, ISO 27001 Lead Auditor) delivering measurable, concrete results.",
    },
    {
      icon: "MessageCircle",
      title: "Dedicated 24/7 support",
      text: "Responsive assistance and a single point of contact for your ongoing security needs.",
    },
    {
      icon: "Scale",
      title: "Compliant & ethical approach",
      text: "Our engagements strictly follow national regulations and international best practices.",
    },
  ],
  STATS: [
    { value: 98, suffix: "%", label: "Customer satisfaction rate" },
    { value: 150, suffix: "+", label: "Audits delivered in Congo" },
    { value: 4.9, suffix: "/5", label: "Average customer rating", decimals: 1 },
  ],
  STAT_CHECK: ["Market analysis reports", "Measurable growth results", "Potential trusted clients"],
  SKILL_TAGS: ["Audit", "Pentest", "Compliance", "Training", "Advisory"],
  QUOTE: {
    text: "Information security is not a product, it is a living process — one that protects your business, your reputation and your future.",
    author: "Pr. Jean-Claude Mboungou",
    role: "President — APSI-CG",
  },
  VALUES: [
    {
      icon: "Target",
      title: "Our mission",
      text: "Promote information security best practices in Congo, unite sector professionals and support organizations in their secure digital transformation.",
    },
    {
      icon: "Eye",
      title: "Our vision",
      text: "Make Congo a cybersecurity reference hub in Central Africa, through a community of committed experts and businesses resilient to cyber threats.",
    },
    {
      icon: "HeartHandshake",
      title: "Our values",
      text: "Excellence, integrity, knowledge sharing and professional ethics guide every one of our actions, trainings and advisory missions.",
    },
  ],
  MEMBER_BENEFITS: [
    {
      icon: "Award",
      title: "Recognized certification",
      text: "Have your skills validated by certifications respected across the region.",
    },
    {
      icon: "Users",
      title: "Professional network",
      text: "Connect with over 850 information security professionals.",
    },
    {
      icon: "GraduationCap",
      title: "Continuous training",
      text: "Stay current with our training, webinars and hands-on workshops.",
    },
  ],
  TESTIMONIALS: [
    {
      logo: "Nabhan",
      quote:
        "APSI-CG transformed our security strategy. Their audit uncovered critical vulnerabilities we were unaware of, and their recommendations reduced our costs and strengthened our resilience.",
      name: "Tomas Addision",
      role: "CEO — National Bank",
      img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
      rating: 5,
    },
    {
      logo: "Congo Telecom",
      quote:
        "We highly recommend APSI-CG for any cybersecurity need. Their professional approach, strategic thinking and practical solutions won us over.",
      name: "Jakulin Farna",
      role: "MD — Congo Telecom",
      img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
      rating: 5,
    },
    {
      logo: "Logitek",
      quote:
        "The training delivered by APSI-CG changed our teams' security culture. The results are measurable: fewer incidents, greater vigilance, real professionalism.",
      name: "Donald Shaver",
      role: "CFO — Logitek",
      img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      rating: 5,
    },
  ],
  FAQS: [
    {
      q: "Do we need technical knowledge to have our company audited?",
      a: "No. Our experts guide you step by step. We always start by understanding your business and your goals, then translate technical aspects into clear, actionable recommendations for your leadership teams.",
    },
    {
      q: "Do you offer customized security solutions?",
      a: "Absolutely. Every organization is unique: we build tailored roadmaps after a thorough assessment of your context, your risks and your budget. No one-size-fits-all solution is imposed.",
    },
    {
      q: "What types of security services do you offer?",
      a: "Audit and compliance (ISO 27001, NIS2, GDPR), penetration testing, governance and risk management, training and awareness, incident response, SOC monitoring and cloud/DevSecOps security.",
    },
    {
      q: "How long does a typical consulting engagement take?",
      a: "An audit usually takes 2 to 6 weeks depending on the size of the organization. Governance engagements run from 3 to 12 months. We always agree on a clear schedule from the start.",
    },
    {
      q: "How do I become a member of the association?",
      a: "Three simple steps: fill in the online membership form, pay your annual dues, then join our community of professionals. You will gain access to our training, events and expertise networks.",
    },
    {
      q: "Do you only work in Brazzaville?",
      a: "No. Our teams operate across Congo and Central Africa. Our SOC monitoring and online training services are available anywhere you have an internet connection.",
    },
  ],
  PRICING: [
    {
      name: "Individual Member",
      price: "50 000",
      period: "FCFA / year",
      desc: "For professionals who want to join the community.",
      features: [
        { text: "Association membership", included: true },
        { text: "Access to events & conferences", included: true },
        { text: "Monthly webinars", included: true },
        { text: "Discounts on training", included: true },
        { text: "Access to the experts network", included: false },
        { text: "Priority security support", included: false },
      ],
      featured: false,
    },
    {
      name: "Organization Member",
      price: "250 000",
      period: "FCFA / year",
      desc: "For companies and organizations of all sizes.",
      features: [
        { text: "Up to 5 members included", included: true },
        { text: "All individual benefits", included: true },
        { text: "2 complimentary trainings per year", included: true },
        { text: "Access to the experts network", included: true },
        { text: "Threat alerts & cyber watch", included: true },
        { text: "Express audit included (1 day)", included: true },
      ],
      featured: true,
    },
    {
      name: "Premium Partner",
      price: "750 000",
      period: "FCFA / year",
      desc: "For large companies and institutional partners.",
      features: [
        { text: "Unlimited members", included: true },
        { text: "All organization benefits", included: true },
        { text: "On-demand CISO (10h/month)", included: true },
        { text: "Priority 24/7 security support", included: true },
        { text: "Risk dashboards", included: true },
        { text: "Co-organization of events", included: true },
      ],
      featured: false,
    },
  ],
  COMMISSIONS: [
    {
      id: "formations-certifications",
      icon: "GraduationCap",
      title: "Training and Certification Commission",
      text: "Skills-building programs, hands-on workshops and support toward professional information security certifications.",
    },
    {
      id: "veille-recherches",
      icon: "Search",
      title: "Threat Intelligence and Research Commission",
      text: "Monitoring emerging vulnerabilities, sharing tools, exchanging lessons learned among experts and publishing research.",
    },
    {
      id: "plaidoyer-institutionnel",
      icon: "Handshake",
      title: "Advocacy and Institutional Relations Commission",
      text: "Dialogue with public and private institutions to structure cybersecurity at national level and evolve the regulatory framework.",
    },
    {
      id: "innovation-projets",
      icon: "Lightbulb",
      title: "Innovation and Projects Commission",
      text: "Design and delivery of the association's innovative projects, practical solutions serving Congo's digital security.",
    },
    {
      id: "contentieux-conformite",
      icon: "Scale",
      title: "Compliance and Legal Commission",
      text: "Regulatory watch (ANSSI, ISO 27001, NIS2, GDPR) and support for Congolese organizations in achieving compliance.",
    },
    {
      id: "communication-medias",
      icon: "Megaphone",
      title: "Communication and Media Commission",
      text: "Awareness campaigns, media presence and management of the association's networks to inform the public about digital risks.",
    },
  ],
  PROJECTS: [
    {
      tag: "Banking sector",
      title: "Security audit — National Bank",
      text: "Full audit of critical banking systems",
      icon: "Landmark",
    },
    {
      tag: "E-commerce",
      title: "Pentest — Payment platform",
      text: "Penetration testing of the e-payment platform",
      icon: "ShoppingCart",
    },
    {
      tag: "Telecommunications",
      title: "NIS2 compliance — Mobile operator",
      text: "Complete regulatory compliance",
      icon: "Building2",
    },
    {
      tag: "Industry",
      title: "Hardening — OT & industrial systems",
      text: "Protection of industrial control systems",
      icon: "Factory",
    },
  ],
  CONTACT_CARDS: [
    {
      icon: "Mail",
      title: "Write to us",
      lines: ["contact@apsi-cg.org"],
      href: "mailto:contact@apsi-cg.org",
    },
    {
      icon: "Phone",
      title: "Call us",
      lines: ["+242 06 123 45 67", "+242 05 123 45 67"],
      href: "tel:+242061234567",
    },
    {
      icon: "MapPin",
      title: "Our address",
      lines: ["Amílcar Cabral Avenue, City centre", "Brazzaville, Republic of Congo"],
    },
    {
      icon: "Clock",
      title: "Office hours",
      lines: ["Mon – Fri: 8:00 – 17:30", "Incident response: 24/7"],
    },
  ],
  DOWNLOADS: [
    {
      icon: ScrollText,
      title: "APSI-CG Bylaws",
      description: "Official bylaws defining the association's mission, governance and operations.",
      category: "Official documents",
      fileSize: "420 KB",
      fileUrl: "#",
    },
    {
      icon: FileText,
      title: "Cybersecurity guide for SMEs",
      description: "Practical guide for small and medium businesses: best practices, security checklist and action plan.",
      category: "Guides",
      fileSize: "2.4 MB",
      fileUrl: "#",
    },
    {
      icon: Shield,
      title: "GDPR compliance checklist",
      description: "Complete checklist to ensure your organization complies with the General Data Protection Regulation.",
      category: "Checklists",
      fileSize: "310 KB",
      fileUrl: "#",
    },
    {
      icon: FileCheck,
      title: "Membership form",
      description: "Form to fill in to join APSI-CG as an active member or supporter.",
      category: "Forms",
      fileSize: "185 KB",
      fileUrl: "#",
    },
    {
      icon: BookOpen,
      title: "2025 annual report",
      description: "Review of the association's activities, projects and outlook for 2025.",
      category: "Reports",
      fileSize: "3.1 MB",
      fileUrl: "#",
    },
    {
      icon: File,
      title: "Security policy template",
      description: "Information security policy template adaptable to your organization.",
      category: "Resources",
      fileSize: "520 KB",
      fileUrl: "#",
    },
  ],
  TEAM: [
    {
      name: "Murphy SEMO",
      role: "APSI-CG President",
      img: "https://www.lhorizonafricain.com/wp-content/uploads/2025/10/Murphy-Semo-1.webp",
    },
    {
      name: "André LONDE",
      role: "APSI-CG Vice President",
      img: `${import.meta.env.BASE_URL}team/londe.jpg`,
    },
    {
      name: "Roch GOUAMPAKA",
      role: "APSI-CG Secretary General",
      img: `${import.meta.env.BASE_URL}team/rod_gouampaka.jpeg`,
    },
    {
      name: "Dessia SITA",
      role: "Treasurer",
      img: `${import.meta.env.BASE_URL}team/sita.jpg`,
    },
    {
      name: "Chadly MOUKOURI",
      role: "OCED Comptroller General",
      img: "https://i1.rgstatic.net/ii/profile.image/11431281209083880-1701614747962_Q512/Chadly-Moukouri-Ngami.jpg",
    },
    {
      name: "Rochard MAPOUKA",
      role: "OCED Secretary General",
      img: `${import.meta.env.BASE_URL}team/rochard_mapouka.jpeg`,
    },
  ],
  EXTRA_TEAM: [
    {
      name: "Vince TOKANOU",
      role: "Head of the Innovation & Projects Commission",
      img: `${import.meta.env.BASE_URL}team/vince-tokanou.jpg`,
    },
    {
      name: "Patrick ITSOUA",
      role: "Head of the Advocacy & Institutional Relations Commission",
      img: `${import.meta.env.BASE_URL}team/patrick-itsoua.jpg`,
    },
    {
      name: "M'VIBOUDOULOU Simon William",
      role: "Head of the Compliance and Legal Commission",
      img: `${import.meta.env.BASE_URL}team/simon-william-mviboudoulou.jpg`,
    },
    {
      name: "Dupond EBOULI",
      role: "Head of the Training & Certification Commission",
      img: `${import.meta.env.BASE_URL}team/dupond_ebouli.png`,
    },
    {
      name: "Fred MABIALA",
      role: "Head of the Research & Threat Intelligence Commission",
      img: `${import.meta.env.BASE_URL}team/fred-mabiala.jpg`,
    },
    {
      name: "Ronnie NSAFFOU-MBATCHI",
      role: "Head of the Communication and Media Commission",
      img: `${import.meta.env.BASE_URL}team/ronnie-nsaffou-mbatchi.jpg`,
    },
    {
      name: "NKODIA SAMBA Andy",
      role: "Data Protection Officer, APSI-CG",
      img: `${import.meta.env.BASE_URL}team/nkodia_andy.png`,
    },
  ],
  EVENTS: [
    {
      icon: "Users",
      title: "Monthly meetups",
      date: "First Thursday of every month",
      place: "Brazzaville",
      text: "Meetups for information security professionals to exchange, share lessons learned and keep up with collective threat watch.",
    },
    {
      icon: "Trophy",
      title: "Capture The Flag (CTF)",
      date: "Twice a year",
      place: "Online",
      text: "Hands-on cybersecurity competitions open to students and professionals to sharpen their technical skills.",
    },
    {
      icon: "CalendarDays",
      title: "APSI-CG Annual Conference",
      date: "Every year",
      place: "Brazzaville",
      text: "The cybersecurity event of the year in Congo: conferences, panels and workshops with national and international experts.",
    },
    {
      icon: "MapPin",
      title: "Awareness workshops",
      date: "Year-round",
      place: "Companies & schools",
      text: "Digital risk awareness campaigns for organizations, schools and the general public.",
    },
  ],
  CYBER_FEATURED: {
    icon: "ShieldCheck",
    year: "2027",
    category: "Flagship event",
    title: "Cyber Immersion 2027",
    day: "25",
    month: "February",
    dateLabel: "Thursday, February 25, 2027 · 8:00 am – 6:00 pm",
    place: "Brazzaville, Congo",
    text: "A full day to understand, counter and govern cyber risks, including those linked to AI.",
    points: [
      "Hands-on workshops",
      "Cyber Crisis Arena",
      "Cyber Experts Arena panel",
      "Free entry, application required",
    ],
    primary: { label: "Join us", to: "/contact" },
    secondary: { label: "Learn more", to: "/evenements" },
  },
  CYBER_EVENTS: [
    {
      icon: "Users",
      category: "Meetups",
      title: "Monthly meetups",
      date: "First Thursday of every month",
      place: "Brazzaville",
      text: "Exchange between information security professionals, lessons learned and collective threat watch.",
    },
    {
      icon: "Trophy",
      category: "Competition",
      title: "Capture The Flag (CTF)",
      date: "Twice a year",
      place: "Online",
      text: "Hands-on cybersecurity competitions open to students and professionals.",
    },
    {
      icon: "CalendarDays",
      category: "Conference",
      title: "APSI-CG Annual Conference",
      date: "Every year",
      place: "Brazzaville",
      text: "Conferences, panels and workshops with national and international experts.",
    },
    {
      icon: "MapPin",
      category: "Awareness",
      title: "Awareness workshops",
      date: "Year-round",
      place: "Companies & schools",
      text: "Digital risk awareness campaigns for organizations and the general public.",
    },
  ],
};
