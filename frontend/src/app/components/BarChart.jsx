import { formatMoney, formatMonth } from "../utils/format";

// Grouped bars, one group per month. series: [{ key, label, color }]
export default function BarChart({ rows, series, format = formatMoney }) {
  const max = Math.max(1, ...rows.flatMap((row) => series.map(({ key }) => row[key])));

  return (
    <div className="barChart">
      <div className="barPlot">
        {rows.map((row) => (
          <div
            className="barGroup"
            key={row.month}
            title={series.map(({ key, label }) => `${label}: ${format(row[key])}`).join("\n")}
          >
            <div className="bars">
              {series.map(({ key, color }) => (
                <div
                  key={key}
                  style={{
                    height: `${(row[key] / max) * 100}%`,
                    minHeight: row[key] > 0 ? 3 : 0,
                    background: color,
                  }}
                />
              ))}
            </div>
            <span>{formatMonth(row.month)}</span>
          </div>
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
