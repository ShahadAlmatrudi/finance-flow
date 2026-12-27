import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAppData } from "../utils/storage";
import { apiFetch } from "../utils/api";
import { formatDate, formatMoney } from "../utils/format";
import AppSidebar from "../components/AppSidebar";
import CountUp from "../components/CountUp";
import ProgressBar from "../components/ProgressBar";

function PlanCard({ plan, onChange, onEdit, onDelete }) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  const percent = Math.min(Math.round((plan.savedAmount / plan.targetAmount) * 100), 100);

  const updateSavings = async (sign) => {
    const value = Number(amount);
    if (!(value > 0)) {
      setError("Enter an amount greater than 0.");
      return;
    }

    try {
      const data = await apiFetch(`/api/plans/${plan._id}/savings`, {
        method: "POST",
        body: JSON.stringify({ amount: sign * value }),
      });
      onChange(data.plan);
      setAmount("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="dashboardPanel">
      <div className="panelHeader">
        <h2>{plan.goalName}</h2>
        <span className="panelNote">{plan.goalType}</span>
      </div>

      <div className="goalBox">
        <div className="categoryTopRow">
          <strong className="goalSaved"><CountUp value={plan.savedAmount} /></strong>
          <span>of {formatMoney(plan.targetAmount)}</span>
        </div>
        <ProgressBar percent={percent} className="goalProgress" />
        <p className="goalMeta">
          {percent}% saved. {formatMoney(plan.monthlySaving)} a month until{" "}
          {formatDate(plan.targetDate)}, in {plan.savingAccount}.
        </p>
      </div>

      <form
        className="cashUpdateForm"
        onSubmit={(event) => {
          event.preventDefault();
          updateSavings(1);
        }}
      >
        <div className="cashUpdateRow">
          <input
            type="number"
            min="0"
            step="0.01"
            aria-label={`Amount for ${plan.goalName}`}
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button type="submit" className="primaryBtn smallBtn">Add savings</button>
          <button type="button" className="secondaryBtn smallBtn" onClick={() => updateSavings(-1)}>
            Take out
          </button>
        </div>
        <small className="errorMsg" role="alert">{error}</small>
      </form>

      <div className="actionRow planActions">
        <button type="button" className="secondaryBtn smallBtn" onClick={() => onEdit(plan)}>
          Edit plan
        </button>
        <button type="button" className="dangerGhostBtn smallBtn" onClick={() => onDelete(plan)}>
          Delete plan
        </button>
      </div>
    </section>
  );
}

export default function Plans() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getAppData().user) {
      navigate("/login");
      return;
    }

    apiFetch("/api/plans")
      .then((data) => setPlans(data.plans))
      .catch((err) => setError(`Could not load your plans. ${err.message}`))
      .finally(() => setLoading(false));
  }, [navigate]);

  const openForm = (plan) => {
    if (plan) {
      sessionStorage.setItem("editingPlan", JSON.stringify(plan));
      sessionStorage.setItem("editingPlanId", plan._id);
    } else {
      sessionStorage.removeItem("editingPlan");
      sessionStorage.removeItem("editingPlanId");
    }
    navigate("/plan-setup");
  };

  const handleDelete = async (plan) => {
    if (!window.confirm(`Delete the plan "${plan.goalName}"?`)) return;

    try {
      await apiFetch(`/api/plans/${plan._id}`, { method: "DELETE" });
      setPlans((current) => current.filter((item) => item._id !== plan._id));
    } catch (err) {
      setError(`The plan was not deleted. ${err.message}`);
    }
  };

  return (
    <div className="appLayout">
      <AppSidebar />

      <main className="mainContent">
        <header className="topBar">
          <div>
            <h1 className="pageHeading">Plans</h1>
            <p className="pageSubheading">
              Record what you put aside. This does not change your card or cash balance.
            </p>
          </div>
          <button type="button" className="primaryBtn" onClick={() => openForm(null)}>
            Add plan
          </button>
        </header>

        {error && <p className="pageAlert" role="alert">{error}</p>}

        {plans.length === 0 ? (
          <section className="dashboardPanel">
            <div className="emptyPanelState">
              {loading ? "Loading..." : "Name a goal and choose a monthly amount to start saving."}
            </div>
          </section>
        ) : (
          plans.map((plan) => (
            <PlanCard
              key={plan._id}
              plan={plan}
              onEdit={openForm}
              onDelete={handleDelete}
              onChange={(updated) =>
                setPlans((current) =>
                  current.map((item) => (item._id === updated._id ? updated : item))
                )
              }
            />
          ))
        )}

        {plans.length > 0 && (
          <p className="pageFootnote">
            Spending limits are on the <Link to="/budget" className="textLink">Budget</Link> page.
          </p>
        )}
      </main>
    </div>
  );
}
