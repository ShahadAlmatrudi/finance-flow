import { useState } from "react";
import { formatMoney, formatMonth } from "../utils/format";

// Grouped bars, one group per month. series: [{ key, label, color }]
// Pointing at, tapping or focusing a month shows its amounts.
export default function BarChart({ rows, series, format = formatMoney }) {
  const max = Math.max(1, ...rows.flatMap((row) => series.map(({ key }) => row[key])));

  const [active, setActive] = useState(null);

  return (
    <div className="barChart">
      <div className={`barPlot ${active ? "hasActive" : ""}`} onPointerLeave={() => setActive(null)}>
        {rows.map((row, i) => (
          <button
            type="button"
            className={`barGroup ${active === row.month ? "isActive" : ""}`}
            key={row.month}
            aria-label={`${formatMonth(row.month)}. ${series
              .map(({ key, label }) => `${label}: ${format(row[key])}`)
              .join(", ")}`}
            onPointerEnter={() => setActive(row.month)}
            onFocus={() => setActive(row.month)}
            onBlur={() => setActive(null)}
            onClick={() => setActive(row.month)}
          >
            {active === row.month && (
              <span className="chartTip" aria-hidden="true">
                <strong>{formatMonth(row.month)}</strong>
                {series.map(({ key, label }) => (
                  <span key={key}>
                    {label} <b>{format(row[key])}</b>
                  </span>
                ))}
              </span>
            )}
            <span className="bars">
              {series.map(({ key, color }) => (
                <i
                  key={key}
                  style={{
                    height: `${(row[key] / max) * 100}%`,
                    minHeight: row[key] > 0 ? 3 : 0,
                    background: color,
                    animationDelay: `${i * 60}ms`,
                  }}
                />
              ))}
            </span>
            <span>{formatMonth(row.month)}</span>
          </button>
        ))}
      </div>

      {series.length > 1 && (
        <div className="barLegend">
          {series.map(({ key, label, color }) => (
            <span key={key}>
              <i style={{ background: color }} />
              {label}
            </span>
          ))}
        </div>
      )}

      <table className="srOnly">
        <thead>
          <tr><th>Month</th>{series.map(({ key, label }) => <th key={key}>{label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.month}>
              <td>{row.month}</td>
              {series.map(({ key }) => <td key={key}>{format(row[key])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
