import { Link } from "react-router-dom";
import { formatMoney } from "../utils/format";

// account: { source: "cash", cardId: null } or { source: "card", cardId }
export default function AccountSelect({ id, label, cards, account, onChange }) {
  return (
    <div className="inputGroup">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={account.source === "cash" ? "cash" : account.cardId}
        onChange={({ target }) =>
          onChange(
            target.value === "cash"
              ? { source: "cash", cardId: null }
              : { source: "card", cardId: target.value }
          )
        }
      >
        {cards.map((card) => (
          <option key={card._id} value={card._id}>
            {card.cardName} •••• {card.cardNumber} ({formatMoney(card.balance)})
          </option>
        ))}
        <option value="cash">Cash</option>
      </select>
      {cards.length === 0 && (
        <p className="fieldHint">
          To use a card, <Link to="/cards" className="textLink">add one first</Link>.
        </p>
      )}
    </div>
  );
}
