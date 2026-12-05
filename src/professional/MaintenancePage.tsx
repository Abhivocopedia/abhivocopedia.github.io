import { useEffect } from "react";
import { profile } from "./data";

declare global {
  interface Window {
    DeveloperConnect?: {
      open: (options?: { source?: string }) => void;
      close: () => void;
    };
  }
}

export function MaintenancePage() {
  function openDeveloperConnect() {
    // The portfolio embeds the real Developer Connect card in its contact section.
    // Maintenance mode uses the same Vercel component in its modal (non-inline) mode.
    const embedScript = document.querySelector<HTMLScriptElement>(
      'script[src*="/developer-connect.js"]'
    );
    embedScript?.removeAttribute("data-inline-selector");
    window.DeveloperConnect?.open({ source: "abhivocopedia" });
  }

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
              className="maintenance-contact-button"
              type="button"
              onClick={openDeveloperConnect}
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

    </main>
  );
}
