import { useState, useEffect } from "react";
import { useCookieConsent } from "../context/CookieConsentContext";
import { useLang } from "../context/LangContext";

export default function CookieConsent() {
  const { consent, hasChoice, categories, acceptAll, rejectAll, saveConsent, openManager, managerOpen, closeManager } = useCookieConsent();
  const { t } = useLang();
  const [draft, setDraft] = useState(consent);

  useEffect(() => {
    const handler = () => openManager();
    window.addEventListener("open-cookie-manager", handler);
    return () => window.removeEventListener("open-cookie-manager", handler);
  }, [openManager]);

  // Re-sync the draft with the stored consent each time the manager opens,
  // otherwise the panel shows (and would save back) the mount-time defaults.
  useEffect(() => {
    if (managerOpen) setDraft(consent);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [managerOpen]);

  if (hasChoice && !managerOpen) return null;

  const renderManager = () => (
    <div className="consent-panel">
      <div className="consent-panel__backdrop" onClick={closeManager} />
      <div className="consent-panel__content" role="dialog" aria-labelledby="consent-title" aria-modal="true">
        <div className="consent-panel__head">
          <h2 id="consent-title">{t("cookieConsent.managerTitle")}</h2>
          <p className="consent-panel__sub">
            {t("cookieConsent.managerSub")}
          </p>
        </div>

        <div className="consent-cats">
          {categories.map((c) => {
            const checked = c.essential ? true : Boolean(draft[c.key]);
            return (
              <label key={c.key} className={`consent-cat ${c.essential ? "essential" : ""}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={c.essential}
                  onChange={(e) => {
                    if (c.essential) return;
                    setDraft({ ...draft, [c.key]: e.target.checked });
                  }}
                />
                <span className="consent-cat__label">
                  <strong>{t(`cookieConsent.cats.${c.key}.label`)}</strong>
                  {c.essential && <span className="consent-badge">{t("cookieConsent.alwaysOn")}</span>}
                </span>
                <p className="consent-cat__desc">{t(`cookieConsent.cats.${c.key}.desc`)}</p>
              </label>
            );
          })}
        </div>

        <div className="consent-panel__foot">
          <div className="consent-panel__actions">
            <button className="btn btn--sm btn--outline" onClick={() => { setDraft({ necessary: true, analytics: false, marketing: false }); }}>{t("cookieConsent.rejectAll")}</button>
            <button className="btn btn--sm btn--outline" onClick={() => { setDraft({ necessary: true, analytics: true, marketing: true }); }}>{t("cookieConsent.acceptAll")}</button>
            <button
              className="btn btn--sm"
              onClick={() => saveConsent({ ...draft, necessary: true })}
            >
              {t("cookieConsent.save")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (managerOpen) return renderManager();

  return (
    <div className={`cookie-banner ${hasChoice ? "cookie-banner--hidden" : ""} `} aria-live="polite">
      <div className="cookie-banner__inner container">
        <div className="cookie-banner__text">
          <span className="cookie-banner__icon">🍪</span>
          <p>
            {t("cookieConsent.bannerPre")}
            <a href={`${import.meta.env.BASE_URL}cookies`} className="underline">{t("cookieConsent.bannerLink1")}</a>
            {t("cookieConsent.bannerMid")}
            <a href={`${import.meta.env.BASE_URL}politique-confidentialite`} className="underline">{t("cookieConsent.bannerLink2")}</a>
            {t("cookieConsent.bannerPost")}
          </p>
        </div>
        <div className="cookie-banner__actions">
          <button className="btn btn--sm" onClick={acceptAll}>{t("cookieConsent.acceptAll")}</button>
          <button className="btn btn--sm btn--outline" onClick={rejectAll}>{t("cookieConsent.rejectAll")}</button>
          <button className="btn btn--sm btn--outline" onClick={openManager}>{t("cookieConsent.manage")}</button>
        </div>
      </div>
    </div>
  );
}
