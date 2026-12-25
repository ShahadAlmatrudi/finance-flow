import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAppData } from "../utils/storage";
import { apiFetch } from "../utils/api";
import { formatMoney } from "../utils/format";
import AppSidebar from "../components/AppSidebar";

export default function Cards() {
  const navigate = useNavigate();


  const [cards, setCards] = useState([]);
  const [cashBalance, setCashBalance] = useState(0);
  const [pageError, setPageError] = useState("");

  const [cardType, setCardType] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardBalance, setCardBalance] = useState("");
  const [primaryCard, setPrimaryCard] = useState(false);
  const [cashAmount, setCashAmount] = useState("");

  const [cardTypeError, setCardTypeError] = useState("");
  const [cardNumberError, setCardNumberError] = useState("");
  const [cardBalanceError, setCardBalanceError] = useState("");
  const [cashError, setCashError] = useState("");

  useEffect(() => {
    const appData = getAppData() || {};

    if (!appData.user) {
      navigate("/signup");
      return;
    }


    loadCards();
    loadCash();
  }, [navigate]);

  const loadCards = async () => {
    try {
      setCards(await apiFetch("/api/cards"));
      setPageError("");
    } catch (error) {
      setPageError(`Could not load your cards. ${error.message}`);
    }
  };

  const loadCash = async () => {
    try {
      const data = await apiFetch("/api/cash");
      setCashBalance(data.balance);
    } catch (error) {
      setPageError(`Could not load your cash. ${error.message}`);
    }
  };

  const clearCardErrors = () => {
    setCardTypeError("");
    setCardNumberError("");
    setCardBalanceError("");
  };

  const handleCardSubmit = async (event) => {
    event.preventDefault();
    clearCardErrors();

    let isValid = true;
    const cleanNumber = cardNumber.trim();

    if (cardType === "") {
      setCardTypeError("Please select a card type.");
      isValid = false;
    }

    if (cardNumber.trim() === "") {
      setCardNumberError("Enter the last 4 digits.");
      isValid = false;
    } else if (!/^\d{4}$/.test(cleanNumber)) {
      setCardNumberError("Enter exactly 4 digits.");
      isValid = false;
    }

    if (cardBalance.trim() === "") {
      setCardBalanceError("Card balance is required.");
      isValid = false;
    } else if (Number(cardBalance) < 0) {
      setCardBalanceError("Card balance cannot be negative.");
      isValid = false;
    }

    if (!isValid) return;

    try {
      await apiFetch("/api/cards", {
        method: "POST",
        body: JSON.stringify({
          cardNumber: cleanNumber,
          cardName: cardType,
          balance: Number(cardBalance),
          primary: primaryCard,
        }),
      });

      setCardType("");
      setCardNumber("");
      setCardBalance("");
      setPrimaryCard(false);

      loadCards();
    } catch (error) {
      setPageError(error.message);
    }
  };

  const handleRemoveCard = async (card) => {
    if (!window.confirm(`Remove ${card.cardName} ${card.cardNumber}? Its transactions stay.`)) return;

    try {
      await apiFetch(`/api/cards/${card._id}`, { method: "DELETE" });
      loadCards();
    } catch (error) {
      setPageError(`The card was not removed. ${error.message}`);
    }
  };

  const handleCashSubmit = async (event) => {
    event.preventDefault();
    setCashError("");

    if (cashAmount.trim() === "") {
      setCashError("Please enter a cash amount.");
      return;
    }

    if (Number(cashAmount) < 0) {
      setCashError("Cash amount cannot be negative.");
      return;
    }

    try {
      const data = await apiFetch("/api/cash", {
        method: "PUT",
        body: JSON.stringify({ balance: Number(cashAmount) }),
      });

      setCashAmount("");
      setCashBalance(data.balance);
    } catch (error) {
      setPageError(error.message);
    }
  };

  return (
    <div className="appPageBody">
      <div className="appLayout">
        <AppSidebar />

        <main className="mainContent">
          <header className="topBar">
            <div>
              <h1 className="pageHeading">Cards & Cash</h1>
              <p className="pageSubheading">
                We only keep the last 4 digits, never the full card number.
              </p>
            </div>
          </header>

          {pageError && <p className="pageAlert" role="alert">{pageError}</p>}

          <section className="transactionsTopGrid">
            <article className="dashboardPanel">
              <div className="panelHeader">
                <h2>Add a card</h2>
              </div>

              <form onSubmit={handleCardSubmit} className="settingsForm">
                <div className="settingsGrid">
                  <div className="inputGroup">
                    <label htmlFor="card-type">Card Type</label>
                    <select
                      id="card-type"
                      value={cardType}
                      onChange={(e) => {
                        setCardType(e.target.value);
                        setCardTypeError("");
                      }}
                      className={cardTypeError ? "inputError" : ""}
                    >
                      <option value="">Select card type</option>
                      <option value="Visa">Visa</option>
                      <option value="Mastercard">Mastercard</option>
                      <option value="Mada">Mada</option>
                    </select>
                    <small className="errorMsg">{cardTypeError}</small>
                  </div>

                  <div className="inputGroup">
                    <label htmlFor="card-number">Last 4 digits</label>
                    <input
                      type="text"
                      id="card-number"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="1234"
                      value={cardNumber}
                      onChange={(e) => {
                        setCardNumber(e.target.value);
                        setCardNumberError("");
                      }}
                      className={cardNumberError ? "inputError" : ""}
                    />
                    <small className="errorMsg">{cardNumberError}</small>
                  </div>
                </div>

                <div className="settingsGrid">
                  <div className="inputGroup">
                    <label htmlFor="card-balance">Current Card Balance</label>
                    <input
                      type="number"
                      id="card-balance"
                      placeholder="Enter current balance"
                      value={cardBalance}
                      onChange={(e) => {
                        setCardBalance(e.target.value);
                        setCardBalanceError("");
                      }}
                      className={cardBalanceError ? "inputError" : ""}
                    />
                    <small className="errorMsg">{cardBalanceError}</small>
                  </div>

                  <div className="inputGroup inlineCheckGroup">
                    <label className="optionLabel checkboxOption">
                      <input
                        type="checkbox"
                        checked={primaryCard}
                        onChange={(e) => setPrimaryCard(e.target.checked)}
                      />
                      Set as primary card
                    </label>
                  </div>
                </div>

                <div className="settingsActionRow">
                  <button type="submit" className="primaryBtn smallBtn">
                    Save Card
                  </button>
                </div>
              </form>
            </article>

            <article className="dashboardPanel">
              <div className="panelHeader">
                <h2>Cash Balance</h2>
              </div>

              <form onSubmit={handleCashSubmit} className="settingsForm">
                <div className="inputGroup">
                  <label htmlFor="cash-amount">Current Cash Amount</label>
                  <input
                    type="number"
                    id="cash-amount"
                    placeholder="Enter amount"
                    value={cashAmount}
                    onChange={(e) => {
                      setCashAmount(e.target.value);
                      setCashError("");
                    }}
                    className={cashError ? "inputError" : ""}
                  />
                  <small className="errorMsg">{cashError}</small>
                </div>

                <div className="settingsActionRow">
                  <button type="submit" className="primaryBtn smallBtn">
                    Save Cash
                  </button>
                </div>
              </form>

              <div className="cashDisplay"><span>Cash on hand</span>
                <strong>{formatMoney(cashBalance)}</strong></div>
            </article>
          </section>

          <section className="dashboardPanel">
            <div className="panelHeader">
              <h2>Saved Cards</h2>
            </div>

            <div className="cardsPreview">
              {cards.length === 0 ? (
                <div className="emptyState">
                  No cards added yet. Add your first card above.
                </div>
              ) : (
                cards.map((card) => (
                  <div
                    key={card._id}
                    className={`savedCard ${
                      card.cardName === "Visa"
                        ? "savedVisa"
                        : card.cardName === "Mastercard"
                        ? "savedMastercard"
                        : card.cardName === "Mada"
                        ? "savedMada"
                        : ""
                    }`}
                  >
                    <div className="savedCardTop">
                      <span className="savedCardBrand">{card.cardName}</span>
                      <button type="button" onClick={() => handleRemoveCard(card)}>Remove</button>
                    </div>

                    <div className="savedCardNumber">
                      •••• {card.cardNumber}
                    </div>

                    <div className="savedCardBottom">
                      <span>{card.primary ? "Primary card" : "Balance"}</span>
                      <strong>{formatMoney(card.balance)}</strong>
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
