import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HiArrowDownRight, HiArrowUpRight } from "react-icons/hi2";
import { getAppData } from "../utils/storage";
import { apiFetch } from "../utils/api";
import { formatDate, formatMoney } from "../utils/format";
import AppSidebar from "../components/AppSidebar";
import AddTransaction from "../components/AddTransaction";
import ImportCsv from "../components/ImportCsv";

const PAGE_SIZE = 50;

export default function Transactions() {
  const navigate = useNavigate();

  const [cards, setCards] = useState([]);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [account, setAccount] = useState({ source: "cash", cardId: null });
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("add");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [shown, setShown] = useState(PAGE_SIZE);

  // Only rows added while the page is open get the "new" animation.
  const knownIds = useRef(null);
  const [newIds, setNewIds] = useState([]);

  const load = useCallback(async () => {
    try {
      const [cardsData, budget, transactionsData] = await Promise.all([
        apiFetch("/api/cards"),
        apiFetch("/api/budget"),
        apiFetch("/api/transactions"),
      ]);
      setCards(cardsData);
      setCategories(budget.categories);
      setTransactions(transactionsData);
      const ids = transactionsData.map((item) => item._id);
      const known = knownIds.current;
      setNewIds(known ? ids.filter((id) => !known.has(id)) : []);
      knownIds.current = new Set(ids);
      setError("");
      return cardsData;
    } catch (err) {
      setError(`Could not load your transactions. ${err.message}`);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getAppData().user) {
      navigate("/login");
      return;
    }

    load().then((cardsData) => {
      const card = cardsData.find((item) => item.primary) || cardsData[0];
      if (card) setAccount({ source: "card", cardId: card._id });
    });
  }, [navigate, load]);

  const handleSaved = (text) => {
    setMessage(text);
    load();
  };

  const handleDelete = async (transaction) => {
    if (!window.confirm(`Delete "${transaction.description}"?`)) return;

    try {
      await apiFetch(`/api/transactions/${transaction._id}`, { method: "DELETE" });
      handleSaved("Transaction deleted.");
    } catch (err) {
      setError(`The transaction was not deleted. ${err.message}`);
    }
  };

  const accountName = ({ source, cardId }) => {
    if (source === "cash") return "Cash";
    const card = cards.find((item) => item._id === cardId);
    return card ? `${card.cardName} ${card.cardNumber}` : "Removed card";
  };

  const term = search.trim().toLowerCase();
  const matches = transactions.filter(
    (item) =>
      (filter === "all" || item.type === filter) &&
      (item.description.toLowerCase().includes(term) || item.category.toLowerCase().includes(term))
  );
  const sum = (type) =>
    matches.filter((item) => item.type === type).reduce((total, item) => total + item.amount, 0);

  const formProps = { cards, categories, account, onAccountChange: setAccount, onSaved: handleSaved };

  return (
    <div className="appLayout">
      <AppSidebar />

      <main className="mainContent">
        <header className="topBar">
          <h1 className="pageHeading">Transactions</h1>
        </header>

        {error && <p className="pageAlert" role="alert">{error}</p>}

        <section className="dashboardPanel">
          <div className="modeTabs" role="group" aria-label="How to add transactions">
            <button type="button" aria-pressed={mode === "add"} onClick={() => setMode("add")}>
              Add one
            </button>
            <button type="button" aria-pressed={mode === "import"} onClick={() => { setMessage(""); setMode("import"); }}>
              Import a statement
            </button>
          </div>

          {mode === "add" ? <AddTransaction {...formProps} /> : <ImportCsv {...formProps} />}
          <p className="settingsSuccessMsg" role="status">{message}</p>
        </section>

        <section className="dashboardPanel">
          <div className="panelHeader">
            <h2>{matches.length} {matches.length === 1 ? "transaction" : "transactions"}</h2>
            <span className="panelNote">
              {formatMoney(sum("income"))} in, {formatMoney(sum("expense"))} out
            </span>
          </div>

          <div className="transactionsToolbar">
            <input
              type="search"
              className="searchInput"
              aria-label="Search transactions"
              placeholder="Search by description or category"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShown(PAGE_SIZE);
              }}
            />
            <select
              className="transactionsFilter"
              aria-label="Type"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setShown(PAGE_SIZE);
              }}
            >
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
            </select>
          </div>

          {matches.length === 0 ? (
            <div className="emptyPanelState">
              {loading
                ? "Loading..."
                : transactions.length === 0
                ? "Add your first transaction with the form above."
                : "No transactions match your search."}
            </div>
          ) : (
            matches.slice(0, shown).map((item) => (
              <div
                className={`transactionCardItem ${newIds.includes(item._id) ? "isNew" : ""}`}
                key={item._id}
              >
                <div className="transactionCardLeft">
                  <span className={`transactionTypeIcon ${item.type}Icon`}>
                    {item.type === "income" ? <HiArrowUpRight /> : <HiArrowDownRight />}
                  </span>
                  <div className="transactionCardContent">
                    <h3>{item.description}</h3>
                    <p>
                      {item.category}, {formatDate(item.date)}, {accountName(item)}
                    </p>
                  </div>
                </div>

                <div className="transactionCardRight">
                  <strong className={item.type === "income" ? "positiveAmount" : ""}>
                    {item.type === "income" ? "+" : "-"}
                    {formatMoney(item.amount)}
                  </strong>
                  <button
                    type="button"
                    className="dangerGhostBtn smallBtn"
                    onClick={() => handleDelete(item)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}

          {matches.length > shown && (
            <button
              type="button"
              className="secondaryBtn showMore"
              onClick={() => setShown(shown + PAGE_SIZE)}
            >
              Show more
            </button>
          )}
        </section>
      </main>
    </div>
  );
}
