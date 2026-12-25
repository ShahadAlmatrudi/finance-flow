import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HiArrowDownRight, HiArrowUpRight } from "react-icons/hi2";
import { getAppData } from "../utils/storage";
import { apiFetch } from "../utils/api";
import { formatDate, formatMoney } from "../utils/format";
import AppSidebar from "../components/AppSidebar";

export default function Transactions() {
  const navigate = useNavigate();


  const [cards, setCards] = useState([]);
  const [cashBalance, setCashBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);

  const [selectedSource, setSelectedSource] = useState("card");
  const [selectedCardId, setSelectedCardId] = useState("");
  const [pdfFileName, setPdfFileName] = useState("");
  const [previewTransactions, setPreviewTransactions] = useState([]);
  const [successMsg, setSuccessMsg] = useState("");
  const [loadError, setLoadError] = useState("");

  const [transactionSearch, setTransactionSearch] = useState("");
  const [transactionFilter, setTransactionFilter] = useState("all");

  useEffect(() => {
    const data = getAppData();

    if (!data.user) {
      navigate("/signup");
      return;
    }

    loadPageData();
  }, [navigate]);

  const loadPageData = async () => {
    try {
      const [cardsData, cashData, transactionsData] = await Promise.all([
        apiFetch("/api/cards"),
        apiFetch("/api/cash"),
        apiFetch("/api/transactions"),
      ]);

      setCards(cardsData);
      setCashBalance(cashData.balance);
      setTransactions(transactionsData);
      setSelectedCardId((current) => current || cardsData[0]?._id || "");
      setLoadError("");
    } catch (error) {
      setLoadError(`Could not load your transactions. ${error.message}`);
    }
  };

  const getSelectedCard = () => {
    return cards.find(
      (card) => String(card.id || card._id) === String(selectedCardId)
    );
  };

  const getPaymentLabel = () => {
    if (selectedSource === "cash") return "Cash";

    const card = getSelectedCard();
    if (!card) return "Card";

    const cardType = card.type || card.cardName || "Card";
    const cardNumber = card.number || card.cardNumber || "";

    return `${cardType} •••• ${
      cardNumber ? String(cardNumber).slice(-4) : "----"
    }`;
  };

  const handlePdfChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file only.");
      event.target.value = "";
      return;
    }

    setPdfFileName(file.name);
    setSuccessMsg("");
    setPreviewTransactions([]);
  };

  const handleExtractFromPdf = () => {
    setSuccessMsg("");

    if (selectedSource === "card" && !selectedCardId) {
      alert("Please select a card first.");
      return;
    }

    if (!pdfFileName) {
      alert("Please choose a PDF statement first.");
      return;
    }

    const paymentLabel = getPaymentLabel();

    const extractedTransactions = [
      {
        id: "preview-1",
        title: "Simulated restaurant transaction",
        description: "Simulated restaurant transaction",
        amount: 35,
        type: "expense",
        category: "Food",
        paymentLabel,
        source: selectedSource,
        date: new Date().toISOString(),
        notes: `Preview from ${pdfFileName}`,
      },
      {
        id: "preview-2",
        title: "Simulated shopping transaction",
        description: "Simulated shopping transaction",
        amount: 120,
        type: "expense",
        category: "Shopping",
        paymentLabel,
        source: selectedSource,
        date: new Date().toISOString(),
        notes: `Preview from ${pdfFileName}`,
      },
      {
        id: "preview-3",
        title: "Simulated income transaction",
        description: "Simulated income transaction",
        amount: 500,
        type: "income",
        category: "Allowance",
        paymentLabel,
        source: selectedSource,
        date: new Date().toISOString(),
        notes: `Preview from ${pdfFileName}`,
      },
    ];

    setPreviewTransactions(extractedTransactions);
  };

  const handleImportTransactions = async () => {
    if (previewTransactions.length === 0) {
      alert("No transactions to import.");
      return;
    }

    try {
      await apiFetch("/api/transactions/import-pdf", {
        method: "POST",
        body: JSON.stringify({
          source: selectedSource,
          cardId: selectedSource === "card" ? selectedCardId : null,
        }),
      });

      setPreviewTransactions([]);
      setPdfFileName("");
      setSuccessMsg("Transactions imported successfully. Balance updated.");

      loadPageData();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleClearPreview = () => {
    setPreviewTransactions([]);
    setPdfFileName("");
    setSuccessMsg("");
  };

  const handleDeleteTransaction = async (id) => {
    const transactionToDelete = transactions.find(
      (item) => String(item._id || item.id) === String(id)
    );

    if (!transactionToDelete) return;

    const transactionName =
      transactionToDelete.description || transactionToDelete.title || "transaction";

    const confirmed = window.confirm(`Delete transaction "${transactionName}"?`);

    if (!confirmed) return;

    try {
      await apiFetch(`/api/transactions/${id}`, { method: "DELETE" });
      loadPageData();
    } catch (error) {
      alert(error.message);
    }
  };

  const filteredTransactions = transactions.filter((item) => {
    const searchValue = transactionSearch.trim().toLowerCase();

    if (transactionFilter !== "all" && item.type !== transactionFilter) {
      return false;
    }

    if (searchValue !== "") {
      return (
        String(item.description || item.title || "")
          .toLowerCase()
          .includes(searchValue) ||
        String(item.category || "").toLowerCase().includes(searchValue)
      );
    }

    return true;
  });

  const totalIncome = filteredTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const totalExpenses = filteredTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <div className="appPageBody">
      <div className="appLayout">
        <AppSidebar />

        <main className="mainContent">
          <header className="topBar">
            <div>
              <h1 className="pageHeading">Transactions</h1>
              <p className="pageSubheading">
                Import a statement to update your card or cash balance. PDF reading
                is a prototype for now and adds sample transactions.
              </p>
            </div>
          </header>

          {loadError && <p className="pageAlert" role="alert">{loadError}</p>}

          <section className="transactionsTopGrid">
            <article className="dashboardPanel">
              <div className="panelHeader">
                <h2>Import Transactions from PDF</h2>
              </div>

              <div className="settingsForm">
                <div className="settingsGrid">
                  <div className="inputGroup">
                    <label>Transaction Source</label>
                    <select
                      value={selectedSource}
                      onChange={(e) => {
                        setSelectedSource(e.target.value);
                        setPreviewTransactions([]);
                        setSuccessMsg("");
                      }}
                    >
                      <option value="card">Card Statement</option>
                      <option value="cash">Cash Transactions</option>
                    </select>
                  </div>

                  {selectedSource === "card" ? (
                    <div className="inputGroup">
                      <label>Select Card Number</label>
                      <select
                        value={selectedCardId}
                        onChange={(e) => {
                          setSelectedCardId(e.target.value);
                          setPreviewTransactions([]);
                          setSuccessMsg("");
                        }}
                      >
                        <option value="">Select card</option>
                        {cards.map((card, index) => {
                          const cardId = card.id || card._id || index;
                          const cardType = card.type || card.cardName || "Card";
                          const cardNumber = card.number || card.cardNumber || "";

                          return (
                            <option key={cardId} value={cardId}>
                              {cardType} ••••{" "}
                              {cardNumber ? String(cardNumber).slice(-4) : "----"} (
                              {formatMoney(card.balance)})
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  ) : (
                    <div className="inputGroup">
                      <label>Cash Balance</label>
                      <input
                        type="text"
                        value={`Cash (${formatMoney(cashBalance)})`}
                        readOnly
                      />
                    </div>
                  )}
                </div>

                <div className="inputGroup">
                  <label htmlFor="pdfUpload">Upload PDF Statement</label>
                  <input
                    type="file"
                    id="pdfUpload"
                    accept="application/pdf"
                    onChange={handlePdfChange}
                  />
                  {pdfFileName && (
                    <small className="settingsSuccessMsg">
                      Selected file: {pdfFileName}
                    </small>
                  )}
                </div>

                <div className="settingsActionRow">
                  <button
                    type="button"
                    className="primaryBtn smallBtn"
                    onClick={handleExtractFromPdf}
                  >
                    Extract Transactions
                  </button>

                  {previewTransactions.length > 0 && (
                    <button
                      type="button"
                      className="secondaryBtn smallBtn"
                      onClick={handleClearPreview}
                    >
                      Clear Preview
                    </button>
                  )}
                </div>

                {successMsg && (
                  <p className="settingsSuccessMsg">{successMsg}</p>
                )}
              </div>
            </article>

            <article className="dashboardPanel">
              <div className="panelHeader">
                <h2>Quick Summary</h2>
              </div>

              <div className="transactionsSummaryList">
                <div className="analyticsSnapshotItem">
                  <span className="analyticsSnapshotLabel">
                    Total Transactions
                  </span>
                  <strong className="analyticsSnapshotValue">
                    {filteredTransactions.length}
                  </strong>
                </div>

                <div className="analyticsSnapshotItem">
                  <span className="analyticsSnapshotLabel">Total Income</span>
                  <strong className="analyticsSnapshotValue">
                    {formatMoney(totalIncome)}
                  </strong>
                </div>

                <div className="analyticsSnapshotItem">
                  <span className="analyticsSnapshotLabel">Total Expenses</span>
                  <strong className="analyticsSnapshotValue">
                    {formatMoney(totalExpenses)}
                  </strong>
                </div>

                <div className="analyticsSnapshotItem">
                  <span className="analyticsSnapshotLabel">Current Cash</span>
                  <strong className="analyticsSnapshotValue">
                    {formatMoney(cashBalance)}
                  </strong>
                </div>
              </div>
            </article>
          </section>

          {previewTransactions.length > 0 && (
            <section className="dashboardPanel">
              <div className="panelHeader">
                <h2>Preview Extracted Transactions</h2>
              </div>

              <div className="transactionsList">
                {previewTransactions.map((transaction) => (
                  <div className="transactionCardItem" key={transaction.id}>
                    <div className="transactionCardLeft">
                      <div
                        className={`transactionTypeIcon ${
                          transaction.type === "income"
                            ? "incomeIcon"
                            : "expenseIcon"
                        }`}
                      >
                        {transaction.type === "income" ? <HiArrowUpRight /> : <HiArrowDownRight />}
                      </div>

                      <div className="transactionCardContent">
                        <h3>{transaction.title}</h3>
                        <p>
                          {transaction.category} • {transaction.paymentLabel} •{" "}
                          {formatDate(transaction.date)}
                        </p>
                        <small>{transaction.notes}</small>
                      </div>
                    </div>

                    <div className="transactionCardRight">
                      <strong
                        className={
                          transaction.type === "income"
                            ? "positiveAmount"
                            : "negativeAmount"
                        }
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {formatMoney(transaction.amount)}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>

              <div className="settingsActionRow">
                <button
                  type="button"
                  className="primaryBtn smallBtn"
                  onClick={handleImportTransactions}
                >
                  Import Transactions
                </button>
              </div>
            </section>
          )}

          <section className="dashboardPanel">
            <div className="panelHeader">
              <h2>Saved Transactions</h2>
            </div>

            <div className="transactionsToolbar">
              <input
                type="text"
                className="searchInput"
                placeholder="Search transactions by title or category..."
                value={transactionSearch}
                onChange={(e) => setTransactionSearch(e.target.value)}
              />

              <select
                className="transactionsFilter"
                value={transactionFilter}
                onChange={(e) => setTransactionFilter(e.target.value)}
              >
                <option value="all">All Transactions</option>
                <option value="income">Income</option>
                <option value="expense">Expenses</option>
              </select>
            </div>

            <div className="transactionsList">
              {filteredTransactions.length === 0 ? (
                <div className="emptyPanelState">
                  No transactions found. Upload a PDF statement to import
                  transactions.
                </div>
              ) : (
                filteredTransactions.map((transaction) => (
                  <div
                    className="transactionCardItem"
                    key={transaction._id || transaction.id}
                  >
                    <div className="transactionCardLeft">
                      <div
                        className={`transactionTypeIcon ${
                          transaction.type === "income"
                            ? "incomeIcon"
                            : "expenseIcon"
                        }`}
                      >
                        {transaction.type === "income" ? <HiArrowUpRight /> : <HiArrowDownRight />}
                      </div>

                      <div className="transactionCardContent">
                        <h3>{transaction.description || transaction.title}</h3>
                        <p>
                          {transaction.category} •{" "}
                          {transaction.paymentLabel ||
                            transaction.paymentMethod ||
                            transaction.source ||
                            "Payment"}{" "}
                          • {formatDate(transaction.date)}
                        </p>
                      </div>
                    </div>

                    <div className="transactionCardRight">
                      <strong
                        className={
                          transaction.type === "income"
                            ? "positiveAmount"
                            : "negativeAmount"
                        }
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {formatMoney(transaction.amount)}
                      </strong>

                      <button
                        type="button"
                        className="dangerGhostBtn smallBtn deleteTransactionBtn"
                        onClick={() =>
                          handleDeleteTransaction(transaction._id || transaction.id)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
