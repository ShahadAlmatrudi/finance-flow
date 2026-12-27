import { useState } from "react";
import { formatMoney } from "../utils/format";

// A small chart of one example month. Pointing at a bar, or tapping it, names it.
export default function MonthBar({ left, spending, children }) {
  const [picked, setPicked] = useState(null);
  const most = Math.max(...spending.map(({ value }) => value));

  return (
    <div className="monthBar">
      <div className="monthBarChart" onPointerLeave={() => setPicked(null)}>
        {spending.map((item) => (
          <button
            key={item.name}
            type="button"
            aria-label={`${item.name}, ${formatMoney(item.value)}`}
            className={picked === item ? "isPicked" : ""}
            onPointerEnter={() => setPicked(item)}
            onFocus={() => setPicked(item)}
            onBlur={() => setPicked(null)}
          >
            <span style={{ height: `${(item.value / most) * 100}%` }} />
          </button>
        ))}
      </div>
      <p>
        <strong>{formatMoney(picked ? picked.value : left)}</strong>
        <span>{picked ? picked.name : "left this month"}</span>
      </p>
      {children}
    </div>
  );
}
