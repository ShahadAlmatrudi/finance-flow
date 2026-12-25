import { formatMoney } from "../utils/format";

// account: { source: "cash", cardId: null } or { source: "card", cardId }
export default function AccountSelect({ id, cards, account, onChange }) {
  return (
    <div className="inputGroup">
      <label htmlFor={id}>Paid with</label>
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
    </div>
  );
}
