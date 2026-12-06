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
    const handleScreenTouch = (event: PointerEvent) => {
      // Any real touch/click anywhere can start playback; the dedicated player button controls pause.
      const target = event.target;
      if (target instanceof Element && target.closest(".maintenance-play-toggle")) return;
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
      audio.volume = 0.75;
      audio.muted = false;
      void audioContextRef.current?.resume();
      void audio.play().catch(() => {
        // Playback can also be started by tapping anywhere on the page.
      });
    } else {
      audio.pause();
    }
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
            <div className="maintenance-action-primary">
              <button
                className="maintenance-contact-button"
                type="button"
                onClick={openDeveloperConnect}
              >
                CONTACT ABHI <span aria-hidden="true">↗</span>
              </button>
              <span className="maintenance-back-note">BACK SOON · BUILDING WITH INTENT</span>
            </div>
            <div className="maintenance-player" aria-label="Music player">
              <div className="maintenance-track-marquee" aria-label="Sakura by Eshan Kesari">
                <span className="maintenance-track-marquee-text">SAKURA <i>·</i> ESHAN KESARI</span>
              </div>
              <div
                className={`maintenance-music-visualizer${isPlaying ? " is-active" : ""}`}
                role="img"
                aria-label={isPlaying ? "Music playing" : "Music paused"}
              >
                {Array.from({ length: 18 }, (_, index) => (
                  <span
                    key={index}
                    ref={(element) => { visualizerBarsRef.current[index] = element!; }}
                  />
                ))}
              </div>
              <button
                className="maintenance-play-toggle"
                type="button"
                onClick={toggleMusic}
                aria-label={isPlaying ? "Pause music" : "Play music"}
                title={isPlaying ? "Pause music" : "Play music"}
              >
                {isPlaying ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM15 5h3v14h-3z" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7V5Z" /></svg>
                )}
              </button>
            </div>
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
