import { useState } from "react";
import { apiFetch } from "../utils/api";
import { today } from "../utils/format";
import AccountSelect from "./AccountSelect";

const INCOME_CATEGORIES = ["Salary", "Allowance", "Freelance", "Gift", "Refund"];

export default function AddTransaction({ cards, categories, account, onAccountChange, onSaved }) {
  const [form, setForm] = useState({
    type: "expense",
    amount: "",
    description: "",
    category: "",
    date: today(),
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isExpense = form.type === "expense";
  const categoryNames = isExpense ? categories.map(({ name }) => name) : INCOME_CATEGORIES;

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!(Number(form.amount) > 0)) return setError("Enter an amount greater than 0.");
    if (!form.description.trim()) return setError("Enter a description.");

    setSaving(true);
    try {
      await apiFetch("/api/transactions", {
        method: "POST",
        body: JSON.stringify({ ...form, ...account }),
      });
      setForm({ ...form, amount: "", description: "" });
      onSaved("Transaction added.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="settingsForm" onSubmit={handleSubmit}>
      <div className="typeSwitch" role="radiogroup" aria-label="Type">
        {["expense", "income"].map((type) => (
          <label key={type} className={form.type === type ? "selected" : ""}>
            <input
              type="radio"
              name="type"
              value={type}
              checked={form.type === type}
              onChange={update}
            />
            {type === "expense" ? "Expense" : "Income"}
          </label>
        ))}
      </div>

      <div className="settingsGrid">
        <div className="inputGroup">
          <label htmlFor="amount">Amount (SAR)</label>
          <input
            id="amount"
            name="amount"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={form.amount}
            onChange={update}
          />
        </div>
        <div className="inputGroup">
          <label htmlFor="date">Date</label>
          <input id="date" name="date" type="date" value={form.date} onChange={update} required />
        </div>
      </div>

      <div className="settingsGrid">
        <div className="inputGroup">
          <label htmlFor="description">Description</label>
          <input
            id="description"
            name="description"
            maxLength={120}
            placeholder={isExpense ? "Groceries" : "December salary"}
            value={form.description}
            onChange={update}
          />
        </div>
        <div className="inputGroup">
          <label htmlFor="category">Category</label>
          <input
            id="category"
            name="category"
            list="category-names"
            maxLength={60}
            placeholder="Choose or type one"
            value={form.category}
            onChange={update}
          />
          <datalist id="category-names">
            {categoryNames.map((name) => <option key={name} value={name} />)}
          </datalist>
        </div>
      </div>

      <AccountSelect
        id="add-account"
        label={isExpense ? "Paid with" : "Received in"}
        cards={cards}
        account={account}
        onChange={onAccountChange}
      />

      <p className="errorMsg" role="alert">{error}</p>
      <div className="settingsActionRow">
        <button type="submit" className="primaryBtn" disabled={saving}>
          {saving ? "Adding..." : isExpense ? "Add expense" : "Add income"}
        </button>
      </div>
    </form>
  );
}
