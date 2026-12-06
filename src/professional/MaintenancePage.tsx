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
  const visualizerBarsRef = useRef<HTMLSpanElement[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const isMutedRef = useRef(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = musicRef.current;
    if (!audio) return;
    audio.volume = 0.75;
    audio.muted = false;

    const AudioContextClass = window.AudioContext;
    let analyser: AnalyserNode | null = null;
    let animationFrame = 0;
    let source: MediaElementAudioSourceNode | null = null;

    if (AudioContextClass) {
      try {
        const context = new AudioContextClass();
        const audioAnalyser = context.createAnalyser();
        audioAnalyser.fftSize = 256;
        audioAnalyser.minDecibels = -88;
        audioAnalyser.maxDecibels = -18;
        audioAnalyser.smoothingTimeConstant = 0.62;
        source = context.createMediaElementSource(audio);
        source.connect(audioAnalyser);
        audioAnalyser.connect(context.destination);
        audioContextRef.current = context;
        analyser = audioAnalyser;
      } catch {
        // The audio still works if Web Audio analysis is unavailable.
      }
    }

    const frequencies = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    const draw = () => {
      if (analyser && frequencies && !audio.paused && !audio.muted) {
        analyser.getByteFrequencyData(frequencies);
        visualizerBarsRef.current.forEach((bar, index) => {
          if (!bar) return;
          const progress = index / Math.max(1, visualizerBarsRef.current.length - 1);
          const bin = Math.min(frequencies.length - 1, Math.max(1, Math.floor(Math.pow(progress, 1.7) * (frequencies.length - 1))));
          const level = Math.max(0, (frequencies[bin] - 18) / 210);
          bar.style.height = `${3 + level * 20}px`;
          bar.style.opacity = `${0.5 + level * 0.5}`;
        });
      } else {
        visualizerBarsRef.current.forEach((bar) => {
          if (!bar) return;
          bar.style.height = "2px";
          bar.style.opacity = "0.28";
        });
      }
      animationFrame = window.requestAnimationFrame(draw);
    };
    animationFrame = window.requestAnimationFrame(draw);

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleScreenTouch = () => {
      // Any real touch/click anywhere on the maintenance page can start playback.
      // The speaker button remains the only control for muting/unmuting.
      if (isMutedRef.current) return;
      audio.volume = 0.75;
      audio.muted = false;
      void audioContextRef.current?.resume();
      if (audio.paused) {
        void audio.play().catch(() => {
          // Some browsers still require a direct play-button gesture.
        });
      }
    };
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    window.addEventListener("pointerdown", handleScreenTouch);
    void audio.play().catch(() => {
      // Browsers may block audible autoplay until the visitor interacts with the page.
    });

    return () => {
      window.cancelAnimationFrame(animationFrame);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      window.removeEventListener("pointerdown", handleScreenTouch);
      source?.disconnect();
      void audioContextRef.current?.close();
      audioContextRef.current = null;
    };
  }, []);

  function toggleMusic() {
    const audio = musicRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.muted = false;
      isMutedRef.current = false;
      setIsMuted(false);
      void audioContextRef.current?.resume();
      void audio.play().catch(() => {
        // Playback remains available through the browser's normal media controls.
      });
      return;
    }

    const nextMuted = !audio.muted;
    audio.muted = nextMuted;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) void audioContextRef.current?.resume();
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

        <div className="maintenance-now-playing">
          <div
            className={`maintenance-music-visualizer${isPlaying && !isMuted ? " is-active" : ""}`}
            role="img"
            aria-label={isPlaying && !isMuted ? "Music playing" : "Music paused"}
          >
            {Array.from({ length: 18 }, (_, index) => (
              <span
                key={index}
                ref={(element) => { visualizerBarsRef.current[index] = element!; }}
              />
            ))}
          </div>
          <div className="maintenance-track-marquee" aria-label="Now playing: Sakura by Eshan Kesari">
            <span className="maintenance-track-marquee-text">SAKURA <i>·</i> ESHAN KESARI</span>
          </div>
        </div>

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
