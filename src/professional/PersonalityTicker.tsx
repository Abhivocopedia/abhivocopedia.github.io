import { useEffect, useState } from "react";

const PERSONALITY_LINES = [
  "Relationship status: Single",
  "Sleep deprived",
  "Half quintal weighing",
  "Half dozen height",
  "Late but latest but not always",
  "Brain has 47 tabs open. Three are frozen.",
  "Currently debugging life.exe",
  "Full-stack by day, overthinking by night",
  "Powered by curiosity and questionable sleep",
  "Deadline mode: activated at 11:59",
  "Quiet outside, compiling inside",
  "One more feature. Famous last words.",
  "More ideas than RAM",
  "Building the future, one commit at a time",
  "Bug hunter by choice, bug creator by accident",
  "Social battery: depends on the Wi-Fi",
  "Sleep schedule: segmentation fault"
];

export function PersonalityTicker() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % PERSONALITY_LINES.length);
    }, 2000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <div className="personality-ticker" aria-label="A few facts about Abhi">
      <span className="personality-ticker-dot" aria-hidden="true" />
      <span key={activeIndex} className="personality-ticker-line">
        {PERSONALITY_LINES[activeIndex]}
      </span>
    </div>
  );
}
