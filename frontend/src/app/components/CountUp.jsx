import { useEffect, useRef, useState } from "react";
import { formatMoney } from "../utils/format";

const DURATION = 900;

// Counts from the number on screen to the new one whenever the value changes.
export default function CountUp({ value, format = formatMoney }) {
  const target = Number(value) || 0;
  const [shown, setShown] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    const from = current.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame;
    let start;

    const step = (time) => {
      start ??= time;
      const progress = still ? 1 : Math.min((time - start) / DURATION, 1);
      const eased = 1 - (1 - progress) ** 3;
      // Whole numbers on the way, the exact amount at the end.
      current.current = progress === 1 ? target : Math.round(from + (target - from) * eased);
      setShown(current.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return format(shown);
}
