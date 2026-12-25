import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAppData, saveAppData } from "../utils/storage";
import { apiFetch } from "../utils/api";
import { formatDate, formatMoney } from "../utils/format";
import AppSidebar from "../components/AppSidebar";

export default function Plans() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const data = await apiFetch("/api/plans");
        if (data.plans && data.plans.length > 0) {
          setPlans(data.plans);
        } else {
          const local = getAppData().plan;
          setPlans(local ? [local] : []);
        }
      } catch (err) {
        console.error("Could not load plans from server:", err.message);
        const local = getAppData().plan;
        setPlans(local ? [local] : []);
      } finally {
        setLoading(false);
      }
    };

    loadPlans();
  }, []);

  const handleDeletePlan = async (planId) => {
    if (!window.confirm("Are you sure you want to delete this plan?")) return;

    try {
      if (planId) {
        await apiFetch(`/api/plans/${planId}`, { method: "DELETE" });
      }
    } catch (err) {
      console.error("Could not delete plan from server:", err.message);
    }

    setPlans((prev) => prev.filter((p) => p._id !== planId));

    if (plans.length <= 1) {
      const data = getAppData();
      data.plan = null;
      saveAppData(data);
    }
  };

  const handleEditPlan = (plan) => {
    sessionStorage.setItem("editingPlan", JSON.stringify(plan));
    sessionStorage.setItem("editingPlanId", plan._id);
    navigate("/plan-setup");
  };

  return (
    <div className="appPageBody">
      <div className="appLayout">
        <AppSidebar />

        <main className="mainContent">
          <header className="topBar">
            <div>
              <h1 className="pageHeading">My Plans</h1>
              <p className="pageSubheading">View and manage your financial plans.</p>
            </div>
            <button
              type="button"
              className="primaryBtn"
              onClick={() => {
                sessionStorage.removeItem("editingPlan");
                sessionStorage.removeItem("editingPlanId");
                navigate("/plan-setup");
              }}
            >
              Add plan
            </button>
          </header>

          {loading ? (
            <section className="dashboardPanel">
              <div className="emptyPanelState">Loading your plans...</div>
            </section>
          ) : plans.length === 0 ? (
            <section className="dashboardPanel">
              <div className="emptyPanelState">
                No plans created yet.
                <div style={{ marginTop: "16px" }}>
                  <Link to="/plan-setup" className="primaryBtn">Create Plan</Link>
                </div>
              </div>
            </section>
          ) : (
            plans.map((plan) => (
              <section className="dashboardPanel" key={plan._id} style={{ marginBottom: "24px" }}>
                <div className="panelHeader">
                  <h2>{plan.goalName || "Unnamed Plan"}</h2>
                  <span className="panelNote">{plan.goalType}</span>
                </div>

                <div className="goalBox" style={{ marginBottom: "24px" }}>
                  <p className="goalMeta">Target amount: {formatMoney(plan.targetAmount)}</p>
                  <p className="goalMeta">Target date: {formatDate(plan.targetDate)}</p>
                  <p className="goalMeta">Monthly saving: {formatMoney(plan.monthlySaving)}</p>
                  <p className="goalMeta">Saving account: {plan.savingAccount || "Not set"}</p>
                  <p className="goalMeta">Auto transfer: {plan.autoTransfer ? "Enabled" : "Disabled"}</p>
                  <p className="goalMeta">Emergency fund priority: {plan.emergencyFund ? "Enabled" : "Disabled"}</p>
                </div>

                <div className="panelHeader">
                  <h2>Budget Categories</h2>
                </div>

                <div className="categoryList" style={{ marginBottom: "24px" }}>
                  {!plan.categories || plan.categories.length === 0 ? (
                    <div className="emptyPanelState">No categories in this plan.</div>
                  ) : (
                    plan.categories.map((category, index) => (
                      <div className="categoryItem" key={category._id || category.name || index}>
                        <div className="categoryTopRow">
                          <span className="categoryName">{category.name}</span>
                          <span className="categoryAmounts">
                            {formatMoney(category.spent || 0)} / {formatMoney(category.limit || 0)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="actionRow" style={{ justifyContent: "flex-start", gap: "12px" }}>
                  <button
                    type="button"
                    className="primaryBtn"
                    onClick={() => handleEditPlan(plan)}
                  >
                    Edit Plan
                  </button>
                  <button
                    type="button"
                    className="secondaryBtn"
                    onClick={() => handleDeletePlan(plan._id)}
                  >
                    Delete Plan
                  </button>
                </div>
              </section>
            ))
          )}
        </main>
      </div>
    </div>
  );
}
