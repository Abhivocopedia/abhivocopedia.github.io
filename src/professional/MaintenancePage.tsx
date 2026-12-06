import { useEffect, useRef, useState } from "react";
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
  const musicRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const audio = musicRef.current;
    if (!audio) return;
    audio.volume = 0.75;
    audio.muted = false;
    void audio.play().catch(() => {
      // Browsers may block audible autoplay until the visitor interacts with the page.
    });
  }, []);

  function toggleMusic() {
    const audio = musicRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.muted = false;
      setIsMuted(false);
      void audio.play().catch(() => {
        // Playback remains available through the browser's normal media controls.
      });
      return;
    }

    const nextMuted = !audio.muted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
  }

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
      <audio ref={musicRef} src="/music.mp3" loop preload="auto" />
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

      <button
        className="maintenance-music-toggle"
        type="button"
        onClick={toggleMusic}
        aria-label={isMuted ? "Unmute background music" : "Mute background music"}
        title={isMuted ? "Unmute music" : "Mute music"}
      >
        {isMuted ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 5 6 9H3v6h3l5 4V5Z" />
            <path d="m17 9 5 6m0-6-5 6" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 5 6 9H3v6h3l5 4V5Z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13" />
          </svg>
        )}
      </button>
    </main>
  );
}
