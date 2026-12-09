import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Star, Phone, ArrowRight, Check, Award,
  ArrowUpRight, Users, Headset, CheckCircle2, ShieldCheck,
  Calendar, MapPin, ChevronDown, ChevronUp,
} from "lucide-react";
import Reveal from "../components/Reveal";
import SectionHead from "../components/SectionHead";
import Counter from "../components/Counter";
import FaqList from "../components/FaqList";
import Carousel from "../components/Carousel";
import CtaSection from "../components/CtaSection";
import Newsletter from "../components/Newsletter";
import { HERO_SLIDES as STATIC_HERO_SLIDES } from "../data/content";
import { useLocalizedContent } from "../context/ContentContext";
import { useLang } from "../context/LangContext";

function Stars({ n = 5 }) {
  const { lang } = useLang();
  return (
    <span className="stars" aria-label={lang === "en" ? `${n} stars` : `${n} étoiles`}>
      {Array.from({ length: n }).map((_, i) => (
        <Star key={i} size={15} fill="currentColor" strokeWidth={0} />
      ))}
    </span>
  );
}

function Btn({ to = "/contact", children, className = "", small }) {
  return (
    <Link to={to} className={`btn ${small ? "btn--sm" : ""} ${className}`}>
      <span className="btn-inner">{children}</span>
      <span className="btn-arrow"><ArrowRight size={16} /></span>
    </Link>
  );
}

function HeroSlider({ slides = STATIC_HERO_SLIDES, interval = 6500 }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), interval);
    return () => clearInterval(t);
  }, [slides.length, interval]);

  return (
    <div className="hero-slider" aria-hidden="true">
      {slides.map((src, i) => (
        <div
          key={src}
          className={`hero-slide ${i === index ? "active" : ""}`}
          style={{ backgroundImage: `url(${src})` }}
        />
      ))}
    </div>
  );
}

export default function Home() {
  const [servicesOpen, setServicesOpen] = useState(false);
      const {
    content: {
      COMPANY, FEATURES, SERVICES, PROJECTS, PROCESS, BRANDS, BLOG_POSTS, IMAGES, HERO_SLIDES, HERO,
      CYBER_FEATURED, CYBER_EVENTS,
    },
  } = useLocalizedContent();
  const { lang, t, pick } = useLang();
  const heroSlides = (HERO.slides && HERO.slides.length > 0) ? HERO.slides : HERO_SLIDES;
  return (
    <>
      {/* ===== HERO ===== */}
      <section className="hero">
        <HeroSlider slides={heroSlides} />
        <div className="container">
          <div>
            <Reveal delay={100}>
              <h1 className="hero-title">
                <strong>{HERO.title1}</strong>,<br />
                <strong>{HERO.title2}</strong> {lang === "en" ? "and" : "et"}<br />
                <strong>{HERO.title3}</strong> <em>{HERO.subtitle}</em>
              </h1>
            </Reveal>
            <Reveal delay={200}>
              <p className="hero-desc">
                {HERO.description}
              </p>
            </Reveal>
            <Reveal delay={300}>
              <div className="hero-ctas">
                <Btn to={HERO.ctaLink || "/contact"} className="btn--member">{HERO.ctaText || pick("Devenir membre", "Become a member")}</Btn>
                <a className="hero-call" href={`tel:${COMPANY.phone.replace(/\s/g, "")}`}>
                  <span className="hero-call-icon"><Phone size={22} /></span>
                  <span>
                    <small>{t("hero.callUs")}</small>
                    <b>{COMPANY.phone}</b>
                  </span>
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===== FEATURES (carrousel 2/vue) ===== */}
      <section className="section">
        <div className="container">
          <SectionHead
            center
            tag={pick("Nos commissions", "Our commissions")}
            text={pick(
              "Explorez des approches de sécurité intégrées pour améliorer vos processus, accroître votre productivité et soutenir le développement de votre organisation.",
              "Explore integrated security approaches to improve your processes, increase your productivity and support your organization's growth.",
            )}
          />
          <Reveal>
            <Carousel slidesPerView={4} gap={16} autoplay={5000}>
              {FEATURES.map((f, i) => (
                <div className="feature-card" key={i}>
                  <span className="feature-icon"><f.icon size={30} strokeWidth={1.8} /></span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                  <Link to="/services" className="link-more">
                    {t("common.learnMore")} <ArrowRight size={15} />
                  </Link>
                </div>
              ))}
            </Carousel>
          </Reveal>
        </div>
      </section>

      {/* ===== ABOUT ===== */}
      <section className="section section--cream section--about">
        <div className="container about-grid">
          <Reveal className="about-visual">
            <img className="about-img-main" src={IMAGES.aboutMain} alt={pick("Équipe APSI-CG en réunion", "APSI-CG team in a meeting")} loading="lazy" />
            <img className="about-img-small" src={IMAGES.aboutSmall} alt={pick("Atelier de travail", "Working session")} loading="lazy" />

          </Reveal>
          <Reveal delay={120} className="about-content">
            <SectionHead
              tag={t("sections.aboutTag")}
              title={
                lang === "en"
                  ? <>APSI-CG, <strong>an association born from a conviction</strong></>
                  : <>L'APSI-CG, <strong>une association née d'une conviction</strong></>
              }
            />
            <p className="lead">
              {lang === "en"
                ? "An association born from a conviction — APSI-CG exists because information security professionals refused to stay silent in the face of digital risks."
                : "Une association née d'une conviction — l'APSI-CG est en effet née parce que des professionnels de la sécurité de l'information ont rejeté le diktat du silence face aux risques numériques."}
            </p>
            <p>
              {lang === "en" ? (
                <><strong>Our mission:</strong> make sure every Congolese person understands the importance of their digital security — by promoting cybersecurity and cyberlaw careers, creating links between experts and raising public awareness of cyber threats and protective provisions.</>
              ) : (
                <><strong>Sa mission :</strong> faire en sorte que chaque Congolais comprenne l'importance de sa sécurité numérique — en valorisant les métiers de la cybersécurité et du cyberdroit, en créant des liens entre experts et en sensibilisant le grand public sur les menaces cybernétiques et les dispositions protectrices.</>
              )}
            </p>
            <Btn to="/a-propos">{t("common.learnMore")}</Btn>
          </Reveal>
        </div>
      </section>

      {/* ===== PROJECTS ===== */}
      <section className="section">
        <div className="container">
          <SectionHead
            row
            tag={pick("Derniers travaux", "Latest projects")}
            title={
              lang === "en"
                ? <strong>Browse our latest creative projects</strong>
                : <strong>Parcourez nos derniers projets créatifs</strong>
            }
            action={
              <Btn to="/projets" className="btn--outline" small>{pick("Voir tous les travaux", "View all work")}</Btn>
            }
          />
          <div className="projects-grid">
            {PROJECTS.map((p, i) => (
              <Reveal key={i} delay={i * 90}>
                <Link to="/projets" className="project-card">
                  <img src={IMAGES[`project${i + 1}`]} alt={p.title} loading="lazy" />
                  <div className="project-overlay">
                    <span className="tag">{p.tag}</span>
                    <h3>{p.title}</h3>
                    <span className="link-more" style={{ marginTop: 12 }}>
                      <ArrowUpRight size={15} /> {pick("Voir le projet", "View project")}
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SERVICES ===== */}
      <section className="section section--services">
        <div className="container">
          <SectionHead
            row
            tag={t("sections.servicesTag")}
            title={
              lang === "en"
                ? <>Modern advisers, <strong>experienced and seasoned</strong></>
                : <>Des conseillers modernes <strong>expérimentés et chevronnés</strong></>
            }
            action={
              <Btn to="/services" className="btn--teal" small>{pick("Voir tous les services", "View all services")}</Btn>
            }
          />
          <div className="services-grid">
            {SERVICES.slice(0, 2).map((s, i) => (
              <Reveal key={i} delay={i * 90}>
                <div className="service-card">
                  <span className="num">0{i + 1}</span>
                  <span className="feature-icon"><s.icon size={30} strokeWidth={1.8} /></span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <ul className="service-list">
                    {s.points.map((p, j) => (
                      <li key={j}><Check size={15} /> {p}</li>
                    ))}
                  </ul>
                  <Link to="/services" className="link-more">
                    {t("common.learnMore")} <ArrowRight size={15} />
                  </Link>
                </div>
              </Reveal>
            ))}
            <Reveal delay={180}>
              <div className="service-cta-card">
                <h3>{pick("Besoin de services personnalisés ?", "Need custom services?")}</h3>
                <p>{pick("Parlons de vos besoins — nous construisons la solution ensemble.", "Let's talk about your needs — we build the solution together.")}</p>
                <div>
                  <Btn to="/contact" small>{t("common.contactUs")}</Btn>
                </div>
              </div>
            </Reveal>
          </div>
          <div className={`services-more ${servicesOpen ? "open" : ""}`}>
            {SERVICES.slice(2, 5).map((s, i) => (
              <Reveal key={i + 2} delay={i * 90}>
                <div className="service-card">
                  <span className="num">0{i + 3}</span>
                  <span className="feature-icon"><s.icon size={30} strokeWidth={1.8} /></span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <ul className="service-list">
                    {s.points.map((p, j) => (
                      <li key={j}><Check size={15} /> {p}</li>
                    ))}
                  </ul>
                  <Link to="/services" className="link-more">
                    {t("common.learnMore")} <ArrowRight size={15} />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
          <button
            className="services-toggle"
            onClick={() => setServicesOpen(!servicesOpen)}
            aria-expanded={servicesOpen}
            aria-label={servicesOpen ? pick("Masquer les services", "Hide services") : pick("Afficher plus de services", "Show more services")}
          >
            {servicesOpen ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
          </button>
        </div>
      </section>

      {/* ===== PROCESS ===== */}
      <section className="section section--cream section--process">
        <div className="container">
          <SectionHead
            center
            tag={pick("Notre engagement", "Our commitment")}
            title={
              lang === "en"
                ? <><strong>APSI-CG</strong> supports you with <strong>awareness and training</strong></>
                : <><strong>APSI-CG</strong>, vous accompagne dans <strong>la sensibilisation et la formation</strong></>
            }
            text={pick(
              "Nous fournissons des services experts en sécurité de l'information pour aider les entreprises à se protéger, à croître et à optimiser leurs opérations.",
              "We provide expert information security services to help businesses protect themselves, grow and optimize their operations.",
            )}
          />
          <div className="process-grid">
            {PROCESS.map((p, i) => (
              <Reveal key={i} delay={i * 110}>
                <div className="process-step">
                  <span className="num">0{i + 1}.</span>
                  <span className="process-icon"><p.icon size={30} strokeWidth={1.8} /></span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                  <ul className="process-list">
                    {p.points.map((pt, j) => (
                      <li key={j}><Check size={14} /> {pt}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CYBER IMMERSION ===== */}
      <section className="section section--cyber">
        <div className="container">
          <SectionHead
            row
            tag={pick("Cyber Immersion", "Cyber Immersion")}
            title={lang === "en" ? <>Our <strong>cyber</strong> events</> : <>Nos rendez-vous <strong>cyber</strong></>}
            action={<Btn to="/evenements" className="btn--outline" small>{pick("Tous les événements", "All events")}</Btn>}
          />
          <Reveal>
            <article className="event-feature">
              <div className="event-feature__body">
                <span className="event-feature__date"><b>{CYBER_FEATURED.day}</b><span>{CYBER_FEATURED.month}</span></span>
                <span className="event-feature__category">{CYBER_FEATURED.category}</span>
                <h3>{CYBER_FEATURED.title}</h3>
                <p className="event-feature__meta"><Calendar size={15} /> {CYBER_FEATURED.dateLabel} <MapPin size={15} /> {CYBER_FEATURED.place}</p>
                <p>{CYBER_FEATURED.text}</p>
                <ul className="event-feature__points">
                  {CYBER_FEATURED.points.map((pt, i) => (<li key={i}><Check size={15} /> {pt}</li>))}
                </ul>
                <div className="event-feature__actions">
                  <Btn to={CYBER_FEATURED.primary.to} className="btn--teal">{CYBER_FEATURED.primary.label}</Btn>
                  <Btn to={CYBER_FEATURED.secondary.to} className="btn--outline">{CYBER_FEATURED.secondary.label}</Btn>
                </div>
              </div>
              <div className="event-feature__panel" aria-hidden="true">
                <span>CYBER</span><span>IMMERSION</span><small>{CYBER_FEATURED.year}</small>
              </div>
            </article>
          </Reveal>
          <div className="events-grid">
            {CYBER_EVENTS.map((e, i) => (
              <Reveal key={i} delay={i * 90}>
                <article className="event-card">
                  <span className="event-card__icon"><e.icon size={22} strokeWidth={1.8} /></span>
                  <span className="event-card__category">{e.category}</span>
                  <h3>{e.title}</h3>
                  <p className="event-card__meta"><Calendar size={14} /> {e.date}</p>
                  <p className="event-card__meta"><MapPin size={14} /> {e.place}</p>
                  <p>{e.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PARTENAIRES (logos) ===== */}
      <section className="section section--cream">
        <div className="container">
          <SectionHead
            center
            tag={pick("Nos partenaires", "Our partners")}
            title={
              lang === "en"
                ? <>Organizations that <strong>trust us</strong></>
                : <>Des organisations qui nous <strong>font confiance</strong></>
            }
            text={pick(
              "Ils nous ont choisis pour sécuriser leurs systèmes d'information et renforcer leur résilience numérique.",
              "They chose us to secure their information systems and strengthen their digital resilience.",
            )}
          />
          <Reveal>
            <div className="brands-row">
              {BRANDS.map((b, i) => (
                <span className="brand-item" key={i} data-tooltip={b.name}>
                  <img src={b.logo} alt={b.name} className="brand-logo" loading="lazy" />
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===== BLOG ===== */}
      <section className="section">
        <div className="container">
          <SectionHead
            row
            tag={pick("Dernier blog", "From the blog")}
            title={
              lang === "en"
                ? <strong>Our latest news</strong>
                : <strong>Nos dernières actualités</strong>
            }
            action={
              <Btn to="/actualites" className="btn--outline" small>{pick("Voir toutes les actualités", "View all news")}</Btn>
            }
          />
          <div className="blog-grid">
            {BLOG_POSTS.map((b, i) => (
              <Reveal key={i} delay={i * 100}>
                <article className="blog-card">
                  <div className="blog-thumb">
                    <img src={b.img} alt={b.title} loading="lazy" />
                    <span className="blog-meta">{b.date}</span>
                  </div>
                  <div className="blog-body">
                    <span className="blog-cat">{b.category}</span>
                    <h3><Link to={`/blog/${b.slug}`}>{b.title}</Link></h3>
                    <p>{b.excerpt}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== NEWSLETTER ===== */}
      <Newsletter />
    </>
  );
}
