import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiOutlineBanknotes, HiOutlineCreditCard } from "react-icons/hi2";
import { getAppData } from "../utils/storage";
import { apiFetch } from "../utils/api";
import { formatDate, formatMoney } from "../utils/format";
import AppSidebar from "../components/AppSidebar";

export default function Budget() {
  const navigate = useNavigate();


  const [plan, setPlan] = useState({});
  const [cards, setCards] = useState([]);
  const [cash, setCashState] = useState(0);
  const [categories, setCategories] = useState([]);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryLimit, setNewCategoryLimit] = useState("");
  const [addCategoryError, setAddCategoryError] = useState("");

  const [updatedCashAmount, setUpdatedCashAmount] = useState("");
  const [cashUpdateError, setCashUpdateError] = useState("");

  const loadFromAPI = async () => {
    try {
      const data = await apiFetch("/api/budget");
      setCategories(data.categories || []);
    } catch (err) {
      console.error("Could not load budget from server:", err.message);

      const local = getAppData();
      setCategories(local.plan?.categories || []);
    }
  };

  useEffect(() => {
    const appData = getAppData();

    if (!appData.user) {
      navigate("/signup");
      return;
    }


    setPlan(appData.plan || {});

    apiFetch("/api/plans")
      .then((data) => data.plans?.[0] && setPlan(data.plans[0]))
      .catch(() => {});
    apiFetch("/api/cards").then(setCards).catch(() => setCards([]));
    apiFetch("/api/cash").then((data) => setCashState(data.balance)).catch(() => setCashState(0));

    loadFromAPI();
  }, [navigate]);

  const handleAddCategory = async (event) => {
    event.preventDefault();
    setAddCategoryError("");

    const name = newCategoryName.trim();
    const limit = Number(newCategoryLimit);

    if (!name) {
      setAddCategoryError("Category name is required.");
      return;
    }

    if (!newCategoryLimit || limit <= 0) {
      setAddCategoryError("Enter a valid category limit.");
      return;
    }

    try {
      await apiFetch("/api/budget/categories", {
        method: "POST",
        body: JSON.stringify({ name, limit }),
      });

      setNewCategoryName("");
      setNewCategoryLimit("");
      await loadFromAPI();
    } catch (err) {
      setAddCategoryError(err.message || "Failed to add category.");
    }
  };

  const handleCashUpdate = async (event) => {
    event.preventDefault();
    setCashUpdateError("");

    const newCash = Number(updatedCashAmount);

    if (updatedCashAmount === "" || newCash < 0) {
      setCashUpdateError("Enter a valid cash amount.");
      return;
    }

    try {
      const data = await apiFetch("/api/cash", {
        method: "PUT",
        body: JSON.stringify({ balance: newCash }),
      });
      setCashState(data.balance);
      setUpdatedCashAmount("");
    } catch (err) {
      setCashUpdateError(err.message);
    }
  };

  const handleEditCategory = async (category) => {
    const newLimit = window.prompt(
      `Enter new limit for ${category.name}:`,
      category.limit
    );

    if (newLimit === null) return;

    const numericLimit = Number(newLimit);

    if (!newLimit || numericLimit <= 0) {
      window.alert("Please enter a valid limit greater than 0.");
      return;
    }

    try {
      await apiFetch(`/api/budget/categories/${category._id}`, {
        method: "PUT",
        body: JSON.stringify({ limit: numericLimit }),
      });

      await loadFromAPI();
    } catch (err) {
      window.alert("Failed to update category: " + err.message);
    }
  };

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;

    try {
      await apiFetch(`/api/budget/categories/${category._id}`, {
        method: "DELETE",
      });

      await loadFromAPI();
    } catch (err) {
      window.alert("Failed to delete category: " + err.message);
    }
  };


  return (
    <div className="appPageBody">
      <div className="appLayout">
        <AppSidebar />

        <main className="mainContent">
          <header className="topBar">
            <div>
              <h1 className="pageHeading">Budget Overview</h1>
              <p className="pageSubheading">
                Manage your categories, limits, cash, and saved cards.
              </p>
            </div>
          </header>

          <section className="budgetTopGrid">
                        <article className="dashboardPanel categoryManagePanel">
              <div className="panelHeader">
                <h2>Category-wise Spending</h2>
              </div>

              <div className="categoryManagerList">
                {!categories.length ? (
                  <div className="emptyPanelState">
                    No categories added yet. Add your first category below.
                  </div>
                ) : (
                  categories.map((category, index) => {
                    const spent = Number(category.spent || 0);
                    const limit = Number(category.limit || 0);
                    const percent =
                      limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
                    const remaining = Math.max(limit - spent, 0);

                    return (
                      <div
                        className="categoryManagerItem"
                        key={category._id || category.name || index}
                      >
                        <div className="categoryManagerTop">
                          <div>
                            <h3>{category.name}</h3>
                            <p>
                              {formatMoney(spent)} spent of {formatMoney(limit)}
                            </p>
                          </div>

                          <div className="categoryManagerActions">
                            <button
                              type="button"
                              className="secondaryBtn smallBtn"
                              onClick={() => handleEditCategory(category)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="dangerGhostBtn smallBtn"
                              onClick={() => handleDeleteCategory(category)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        <div className="categoryBar">
                          <div
                            className="categoryBarFill"
                            style={{ width: `${percent}%` }}
                          ></div>
                        </div>

                        <div className="categoryManagerBottom">
                          <span>{Math.round(percent)}% used</span>
                          <span>{formatMoney(remaining)} left</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleAddCategory} className="addCategoryForm">
                <div className="addCategoryGrid">
                  <input
                    type="text"
                    placeholder="New category name"
                    value={newCategoryName}
                    onChange={(e) => {
                      setNewCategoryName(e.target.value);
                      setAddCategoryError("");
                    }}
                    className={addCategoryError ? "inputError" : ""}
                  />

                  <input
                    type="number"
                    placeholder="Monthly limit"
                    value={newCategoryLimit}
                    onChange={(e) => {
                      setNewCategoryLimit(e.target.value);
                      setAddCategoryError("");
                    }}
                    className={addCategoryError ? "inputError" : ""}
                  />

                  <button type="submit" className="primaryBtn smallBtn">
                    Add New Category
                  </button>
                </div>

                <small className="errorMsg">{addCategoryError}</small>
              </form>
            </article>
          </section>

          <section className="budgetBottomGrid">
            <article className="dashboardPanel accountBalancePanel">
              <div className="panelHeader">
                <h2>Accounts & Balances</h2>
              </div>

              <div className="accountBalanceList">
                {!cards.length && cash === 0 ? (
                  <div className="emptyPanelState">
                    No cash or cards saved yet.
                  </div>
                ) : (
                  <>
                    {cards.map((card, index) => (
                      <div
                        className="accountRow"
                        key={card.id || card._id || card.number || index}
                      >
                        <div className="accountLeft">
                          <div className="accountIcon"><HiOutlineCreditCard /></div>
                          <div>
                            <h4>{card.cardName}</h4>
                            <p>
                              •••• {card.cardNumber}
                              {card.primary ? ", primary" : ""}
                            </p>
                          </div>
                        </div>

                        <div className="accountAmount">
                          {formatMoney(card.balance || 0)}
                        </div>
                      </div>
                    ))}

                    <div className="accountRow">
                      <div className="accountLeft">
                        <div className="accountIcon"><HiOutlineBanknotes /></div>
                        <div>
                          <h4>Cash</h4>
                          <p>Available balance</p>
                        </div>
                      </div>

                      <div className="accountAmount">{formatMoney(cash)}</div>
                    </div>
                  </>
                )}
              </div>

              <form onSubmit={handleCashUpdate} className="cashUpdateForm">
                <div className="cashUpdateRow">
                  <input
                    type="number"
                    placeholder="Enter new cash amount"
                    value={updatedCashAmount}
                    onChange={(e) => {
                      setUpdatedCashAmount(e.target.value);
                      setCashUpdateError("");
                    }}
                    className={cashUpdateError ? "inputError" : ""}
                  />

                  <button type="submit" className="primaryBtn smallBtn">
                    Update Cash
                  </button>
                </div>

                <small className="errorMsg">{cashUpdateError}</small>
              </form>
            </article>

            <article className="dashboardPanel budgetGoalPanel">
              <div className="panelHeader">
                <h2>Current Goal</h2>
              </div>

              <div className="goalBox">
                <p className="goalType">{plan.goalType || "No goal type"}</p>
                <h3 className="goalName">{plan.goalName || "No goal set yet"}</h3>
                <p className="goalMeta">
                  Target amount: {formatMoney(plan.targetAmount || 0)}
                </p>
                <p className="goalMeta">
                  Target date: {plan.targetDate ? formatDate(plan.targetDate) : "--"}
                </p>
                <p className="goalMeta">
                  Monthly saving: {formatMoney(plan.monthlySaving || 0)}
                </p>
              </div>

              <div className="budgetGoalActions">
                <Link to="/plan-setup" className="primaryBtn smallBtn">
                  Edit Goal
                </Link>
              </div>
            </article>
          </section>
        </main>
      </div>
    </div>
  );
}
