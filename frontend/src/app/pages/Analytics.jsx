import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAppData } from "../utils/storage";
import { apiFetch } from "../utils/api";
import { formatMoney } from "../utils/format";
import AppSidebar from "../components/AppSidebar";
import CountUp from "../components/CountUp";
import BarChart from "../components/BarChart";

const SERIES = [
  { key: "income", label: "Income", color: "var(--good)" },
  { key: "expense", label: "Expenses", color: "var(--chart-second)" },
];

function getStatus(percent) {
  if (percent > 100) return { label: "Over the limit", className: "performanceCritical" };
  if (percent >= 80) return { label: "Close to the limit", className: "performanceWarning" };
  if (percent >= 50) return { label: "More than half used", className: "performanceModerate" };
  return { label: "Plenty left", className: "performanceHealthy" };
}

export default function Analytics() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getAppData().user) {
      navigate("/login");
      return;
    }

    apiFetch("/api/analytics/summary")
      .then(setData)
      .catch((err) => setError(`Could not load your analytics. ${err.message}`));
  }, [navigate]);

  return (
    <div className="appLayout">
      <AppSidebar />

      <main className="mainContent">
        <header className="topBar">
          <div>
            <h1 className="pageHeading">Analytics</h1>
            <p className="pageSubheading">Worked out from the transactions you added.</p>
          </div>
        </header>

        {error && <p className="pageAlert" role="alert">{error}</p>}
        {!data && !error && <p className="pageSubheading">Loading...</p>}

        {data && (
          <>
            <section className="analyticsTopCards">
              <article className="analyticsStatCard">
                <span className="analyticsStatLabel">Spent this month</span>
                <p className="analyticsStatValue"><CountUp value={data.totalSpending} /></p>
              </article>
              <article className="analyticsStatCard">
                <span className="analyticsStatLabel">Income this month</span>
                <p className="analyticsStatValue"><CountUp value={data.totalIncome} /></p>
              </article>
              <article className="analyticsStatCard">
                <span className="analyticsStatLabel">Highest category</span>
                <p className="analyticsStatValue analyticsStatText">{data.topCategory?.name || "None yet"}</p>
                {data.topCategory && (
                  <span className="analyticsStatNote">{formatMoney(data.topCategory.spent)}</span>
                )}
              </article>
              <article className="analyticsStatCard">
                <span className="analyticsStatLabel">Goal saved</span>
                <p className="analyticsStatValue"><CountUp value={data.goalProgress} format={(n) => `${n}%`} /></p>
                <span className="analyticsStatNote">{data.goalName || "No goal yet"}</span>
              </article>
            </section>

            <section className="analyticsGrid">
              <article className="dashboardPanel">
                <div className="panelHeader"><h2>Income and expenses, last 6 months</h2></div>
                <BarChart rows={data.monthly} series={SERIES} />
              </article>

              <article className="dashboardPanel">
                <div className="panelHeader"><h2>What stands out</h2></div>
                {data.insights.length === 0 ? (
                  <div className="emptyPanelState">Add a few transactions to see insights.</div>
                ) : (
                  data.insights.map((insight) => (
                    <div className="analyticsInsightItem" key={insight.title}>
                      <h3>{insight.title}</h3>
                      <p>{insight.text}</p>
                    </div>
                  ))
                )}
              </article>
            </section>

            <section className="dashboardPanel">
              <div className="panelHeader"><h2>Budget this month</h2></div>
              {data.categories.length === 0 ? (
                <div className="emptyPanelState">Add categories on the Budget page to compare them here.</div>
              ) : (
                data.categories.map((category) => {
                  const percent = category.limit
                    ? Math.round((category.spent / category.limit) * 100)
                    : 0;
                  const status = getStatus(percent);

                  return (
                    <div className="analyticsPerformanceItem" key={category._id}>
                      <div>
                        <h3>{category.name}</h3>
                        <p>
                          {status.label}, {formatMoney(category.spent)} of {formatMoney(category.limit)}
                        </p>
                      </div>
                      <span className={`analyticsPerformanceRight ${status.className}`}>{percent}%</span>
                    </div>
                  );
                })
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
