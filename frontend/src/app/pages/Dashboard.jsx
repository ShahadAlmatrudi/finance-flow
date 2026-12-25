import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAppData } from "../utils/storage";
import { apiFetch } from "../utils/api";
import { formatDate, formatMoney } from "../utils/format";
import AppSidebar from "../components/AppSidebar";
import FlowChart from "../components/FlowChart";

export default function Dashboard() {
  const navigate = useNavigate();
  const [firstName] = useState(() => (getAppData().user?.fullname || "there").split(" ")[0]);

  const [cash, setCash] = useState(0);
  const [cards, setCards] = useState([]);
  const [plan, setPlan] = useState(() => getAppData().plan || {});
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!getAppData().user) {
      navigate("/login");
      return;
    }

    const load = async () => {
      try {
        const [summary, cardsData, cashData, transactionsData] = await Promise.all([
          apiFetch("/api/dashboard/summary"),
          apiFetch("/api/cards"),
          apiFetch("/api/cash"),
          apiFetch("/api/transactions"),
        ]);

        setCategories(summary.categories || []);
        if (summary.plan) setPlan(summary.plan);
        setCards(cardsData);
        setCash(cashData.balance);
        setTransactions(transactionsData);
      } catch (error) {
        setLoadError(`Could not load your dashboard. ${error.message}`);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [navigate]);

  const totalLimit = categories.reduce((sum, c) => sum + Number(c.limit || 0), 0);
  const totalSpent = categories.reduce((sum, c) => sum + Number(c.spent || 0), 0);
  const left = totalLimit - totalSpent;
  const cardsTotal = cards.reduce((sum, card) => sum + Number(card.balance || 0), 0);

  let budgetHeading = `${formatMoney(left)} left of your ${formatMoney(totalLimit)} budget`;
  if (left < 0) budgetHeading = `${formatMoney(-left)} over your ${formatMoney(totalLimit)} budget`;
  if (!categories.length) budgetHeading = loading ? "Loading your budget..." : "No budget yet";

  return (
    <div className="appPageBody">
      <div className="appLayout">
        <AppSidebar />

        <main className="mainContent">
          <header className="topBar">
            <h1 className="pageHeading">Hi, {firstName}</h1>
            <Link to="/transactions" className="primaryBtn">Import transactions</Link>
          </header>

          {loadError && <p className="pageAlert" role="alert">{loadError}</p>}

          <section className="dashboardPanel flowPanel">
            <div className="panelHeader">
              <h2>{budgetHeading}</h2>
              <Link to="/budget" className="textLink">Edit budget</Link>
            </div>

            {categories.length > 0 ? (
              <FlowChart
                total={totalLimit}
                sourceLabel="Budget"
                items={categories.map((c) => ({ name: c.name, value: Number(c.spent || 0) }))}
                restLabel="Left to spend"
              />
            ) : (
              !loading && (
                <div className="emptyPanelState">
                  Add categories with a monthly limit to see how your budget splits up.
                  <Link to="/budget" className="primaryBtn">Add a category</Link>
                </div>
              )
            )}
          </section>

          <section className="balanceStrip" aria-label="Balances">
            <Link to="/cards" className="balanceItem">
              <span>Cash</span>
              <strong>{formatMoney(cash)}</strong>
              <small>On hand</small>
            </Link>
            <Link to="/cards" className="balanceItem">
              <span>Cards</span>
              <strong>{formatMoney(cardsTotal)}</strong>
              <small>
                {cards.length === 0
                  ? "No cards added"
                  : `Across ${cards.length} card${cards.length === 1 ? "" : "s"}`}
              </small>
            </Link>
            <Link to="/plans" className="balanceItem balanceGoal">
              <span>{plan.goalName || "Saving goal"}</span>
              <strong>{plan.targetAmount ? formatMoney(plan.targetAmount) : "Not set"}</strong>
              <small>
                {plan.monthlySaving
                  ? `${formatMoney(plan.monthlySaving)} a month until ${formatDate(plan.targetDate)}`
                  : "Create a plan to start saving"}
              </small>
            </Link>
          </section>

          <section className="dashboardGrid">
            <div className="dashboardPanel">
              <div className="panelHeader">
                <h2>Recent transactions</h2>
                <Link to="/transactions" className="textLink">See all</Link>
              </div>

              {transactions.length === 0 ? (
                <div className="emptyPanelState">
                  Transactions you import will show up here.
                </div>
              ) : (
                <div className="transactionList">
                  {transactions.slice(0, 5).map((transaction) => (
                    <div className="transactionItem" key={transaction._id}>
                      <div>
                        <h4>{transaction.description}</h4>
                        <p>{transaction.category}, {formatDate(transaction.date)}</p>
                      </div>
                      <strong
                        className={transaction.type === "income" ? "positiveAmount" : "negativeAmount"}
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {formatMoney(transaction.amount)}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="dashboardPanel">
              <div className="panelHeader">
                <h2>Category limits</h2>
              </div>

              {categories.length === 0 ? (
                <div className="emptyPanelState">Your category limits will show up here.</div>
              ) : (
                <div className="categoryList">
                  {categories.map((category) => {
                    const spent = Number(category.spent || 0);
                    const limit = Number(category.limit || 0);
                    const percent = limit > 0 ? Math.round((spent / limit) * 100) : 0;

                    return (
                      <div className="categoryItem" key={category._id}>
                        <div className="categoryTopRow">
                          <span className="categoryName">{category.name}</span>
                          <span className="categoryAmounts">
                            {formatMoney(spent)} of {formatMoney(limit)}
                          </span>
                        </div>
                        <div className="categoryBar">
                          <div
                            className={`categoryBarFill ${percent >= 90 ? "nearLimit" : ""}`}
                            style={{ width: `${Math.min(percent, 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
