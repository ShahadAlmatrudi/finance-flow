import AdminPage from "../components/AdminPage";
import useAdminData from "../components/useAdminData";
import BarChart from "../../app/components/BarChart";
import { downloadCsv, toCsv } from "../../app/utils/csv";
import { formatMoney } from "../../app/utils/format";

const SERIES = [
  { key: "income", label: "Income", color: "var(--good)" },
  { key: "expense", label: "Expenses", color: "var(--chart-second)" },
];

export default function AdminReports() {
  const { data, error } = useAdminData("/reports");

  const exportReport = () =>
    downloadCsv(
      "financeflow-report.csv",
      toCsv([
        ["Month", "Income (SAR)", "Expenses (SAR)", "Transactions"],
        ...data.monthly.map((row) => [row.month, row.income, row.expense, row.count]),
      ])
    );

  const largest = data?.categories[0]?.amount || 1;

  return (
    <AdminPage
      title="Reports"
      subtitle="All users together, last 12 months."
      error={error}
      actions={
        data && (
          <button type="button" className="admin-primary-btn" onClick={exportReport}>Export CSV</button>
        )
      }
    >
      {!data && !error && <p className="admin-page-subtitle">Loading...</p>}

      {data && (
        <section className="admin-dashboard-grid">
          <div className="admin-panel">
            <div className="admin-panel-header"><h2>Income and expenses</h2></div>
            <BarChart rows={data.monthly} series={SERIES} />
          </div>

          <div className="admin-panel">
            <div className="admin-panel-header"><h2>Top spending categories</h2></div>
            {data.categories.length === 0 ? (
              <p className="admin-empty">No expenses yet.</p>
            ) : (
              <div className="categoryList">
                {data.categories.map(({ name, amount }) => (
                  <div key={name}>
                    <div className="categoryTopRow">
                      <span className="categoryName">{name}</span>
                      <span className="categoryAmounts">{formatMoney(amount)}</span>
                    </div>
                    <div className="categoryBar">
                      <div className="categoryBarFill" style={{ width: `${(amount / largest) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </AdminPage>
  );
}
