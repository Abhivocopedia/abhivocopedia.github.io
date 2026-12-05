import { useEffect, useRef, useState } from "react";
import { contacts, profile } from "./data";

export function MaintenancePage() {
  const [contactOpen, setContactOpen] = useState(false);
  const contactTriggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousTitle = document.title;
    const existingRobots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previousRobots = existingRobots?.content;
    const robots = existingRobots || document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    if (!existingRobots) document.head.appendChild(robots);
    document.title = "Temporarily Offline | Abhinandana Bhatta";

    return () => {
      document.title = previousTitle;
      if (existingRobots && previousRobots !== undefined) {
        existingRobots.content = previousRobots;
      } else {
        robots.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (!contactOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setContactOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [contactOpen]);

  return (
    <main className="maintenance-page">
      <img className="maintenance-photo" src={profile.photo} alt="" aria-hidden="true" />
      <div className="maintenance-wash" aria-hidden="true" />
      <div className="maintenance-orbit" aria-hidden="true" />
      <div className="maintenance-content">
        <div className="maintenance-brand-row">
          <a className="maintenance-wordmark" href="/" aria-label="Abhivocopedia home">ABHIVOCOPEDIA<span>.</span></a>
          <span className="maintenance-code">STATUS // 01</span>
        </div>

        <section className="maintenance-message" aria-labelledby="maintenance-title">
          <div className="maintenance-eyebrow">
            <span className="maintenance-status-dot" aria-hidden="true" />
            <span>SYSTEM STATUS · TEMPORARILY OFFLINE</span>
          </div>
          <p className="maintenance-overline">A SMALL PAUSE. NOTHING MORE.</p>
          <h1 id="maintenance-title">The website is<br /><em>taking a breather.</em></h1>
          <p className="maintenance-description">
            The website is down for a little while. Abhi will bring it back soon.
            Thanks for being patient while things get a little tune-up.
          </p>
          <div className="maintenance-actions">
            <button
              ref={contactTriggerRef}
              className="maintenance-contact-button"
              type="button"
              onClick={() => setContactOpen(true)}
            >
              CONTACT ABHI <span aria-hidden="true">↗</span>
            </button>
            <span className="maintenance-back-note">BACK SOON · BUILDING WITH INTENT</span>
          </div>
        </section>

        <footer className="maintenance-footer">
          <span>ABHINANDANA BHATTA</span>
          <span>DAVANGERE · INDIA</span>
          <span>© {new Date().getFullYear()} ABHIVOCOPEDIA</span>
        </footer>
      </div>

      {contactOpen && (
        <div
          className="maintenance-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setContactOpen(false);
          }}
        >
          <section
            className="maintenance-contact-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="maintenance-contact-title"
          >
            <div className="maintenance-card-topline">
              <span>DEVELOPER CONNECT · CONTACT CARD</span>
              <button
                ref={closeButtonRef}
                type="button"
                className="maintenance-card-close"
                aria-label="Close contact card"
                onClick={() => setContactOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="maintenance-card-profile">
              <div className="maintenance-card-monogram" aria-hidden="true">AB<span>.</span></div>
              <div>
                <p className="eyebrow">THE PERSON BEHIND THE CODE</p>
                <h2 id="maintenance-contact-title">{profile.name}</h2>
                <p>{profile.role} · Full-stack Developer</p>
              </div>
            </div>
            <div className="maintenance-card-links">
              {contacts.map((contact, index) => (
                <a
                  key={contact.brand}
                  href={contact.href}
                  target={contact.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={contact.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                  aria-label={contact.action + " " + contact.label}
                >
                  <span className="maintenance-card-link-index">0{index + 1}</span>
                  <span className="maintenance-card-link-copy">
                    <strong>{contact.label}</strong>
                    <small>{contact.value}</small>
                  </span>
                  <span className="maintenance-card-link-action">{contact.action} ↗</span>
                </a>
              ))}
            </div>
            <p className="maintenance-card-footnote">A DIRECT LINE TO ABHI · THANKS FOR REACHING OUT</p>
          </section>
        </div>
      )}
    </main>
  );
}
