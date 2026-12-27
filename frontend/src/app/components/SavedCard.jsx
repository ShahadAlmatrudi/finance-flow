import { formatMoney } from "../utils/format";

const STYLES = { Visa: "savedVisa", Mastercard: "savedMastercard", Mada: "savedMada" };

// The card leans toward the pointer and the light moves across it.
function lean(event) {
  if (event.pointerType === "touch") return;
  const box = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  const { style } = event.currentTarget;
  style.setProperty("--lean-x", `${(0.5 - y) * 12}deg`);
  style.setProperty("--lean-y", `${(x - 0.5) * 14}deg`);
  style.setProperty("--light-x", `${x * 100}%`);
  style.setProperty("--light-y", `${y * 100}%`);
}

function settle(event) {
  event.currentTarget.style.setProperty("--lean-x", "0deg");
  event.currentTarget.style.setProperty("--lean-y", "0deg");
}

export default function SavedCard({ card, onRemove }) {
  return (
    <div
      className={`savedCard ${STYLES[card.cardName] || ""}`}
      onPointerMove={lean}
      onPointerLeave={settle}
    >
      <div className="savedCardTop">
        <span className="savedCardBrand">{card.cardName}</span>
        <button type="button" onClick={() => onRemove(card)}>Remove</button>
      </div>

      <div className="savedCardNumber">•••• {card.cardNumber}</div>

      <div className="savedCardBottom">
        <span>{card.primary ? "Primary card" : "Balance"}</span>
        <strong>{formatMoney(card.balance)}</strong>
      </div>
    </div>
  );
}
