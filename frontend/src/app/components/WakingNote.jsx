import { useEffect, useState } from "react";

const PATIENCE_MS = 3000;

function Note() {
  const [late, setLate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLate(true), PATIENCE_MS);
    return () => clearTimeout(timer);
  }, []);

  return late ? "The server was asleep and is waking up. This can take about a minute." : null;
}

// The free server sleeps when nobody visits. Explains the wait when a request is slow.
export default function WakingNote({ waiting }) {
  return <p className="wakingNote" role="status">{waiting && <Note />}</p>;
}
