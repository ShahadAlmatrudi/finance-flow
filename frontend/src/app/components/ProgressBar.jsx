import { useRef } from "react";
import useInView from "../utils/useInView";

// Fills from empty when it is first seen, then moves to each new value.
// With `limit`, the colour warns at 90% and turns red once the limit is passed.
export default function ProgressBar({ percent, limit = false, className = "" }) {
  const ref = useRef(null);
  const seen = useInView(ref);
  const width = seen ? Math.min(Math.max(percent, 0), 100) : 0;

  let state = "";
  if (limit && percent > 100) state = "overLimit";
  else if (limit && percent >= 90) state = "nearLimit";

  return (
    <div className={`categoryBar ${className}`} ref={ref}>
      <div className={`categoryBarFill ${state}`} style={{ width: `${width}%` }} />
    </div>
  );
}
