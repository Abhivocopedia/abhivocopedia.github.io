import { useEffect, useRef, useState } from "react";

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

function createRandomOrder(previousIndex: number): number[] {
  const order = PERSONALITY_LINES.map((_, index) => index);

  // Fisher-Yates shuffle: every line appears once before the next shuffle.
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
  }

  // Prevent the last line of one round from repeating at the start of the next.
  if (order.length > 1 && order[0] === previousIndex) {
    const swapIndex = 1 + Math.floor(Math.random() * (order.length - 1));
    [order[0], order[swapIndex]] = [order[swapIndex], order[0]];
  }

  return order;
}

export function PersonalityTicker() {
  const [activeIndex, setActiveIndex] = useState(
    () => Math.floor(Math.random() * PERSONALITY_LINES.length)
  );
  const activeIndexRef = useRef(activeIndex);
  const randomOrderRef = useRef<number[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    randomOrderRef.current = createRandomOrder(activeIndexRef.current);

    const intervalId = window.setInterval(() => {
      if (randomOrderRef.current.length === 0) {
        randomOrderRef.current = createRandomOrder(activeIndexRef.current);
      }

      const nextIndex = randomOrderRef.current.shift();
      if (nextIndex === undefined) return;

      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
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
