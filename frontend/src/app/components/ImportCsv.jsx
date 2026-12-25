import { useState } from "react";
import { apiFetch } from "../utils/api";
import { formatDate, formatMoney } from "../utils/format";
import { TEMPLATE, downloadCsv, parseStatement, readTextFile } from "../utils/csv";
import AccountSelect from "./AccountSelect";

const MAX_ROWS = 500;

export default function ImportCsv({ cards, categories, account, onAccountChange, onSaved }) {
  const [rows, setRows] = useState([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [updateBalance, setUpdateBalance] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleFile = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setNote("");
    setRows([]);

    if (/\.(xlsx?|pdf)$/i.test(file.name)) {
      setError("Save the statement as CSV first. In Excel, choose File, Save As, CSV UTF-8.");
      return;
    }

    try {
      const { transactions, skipped } = parseStatement(await readTextFile(file));
      if (transactions.length > MAX_ROWS) {
        setError(`This file has ${transactions.length} rows. Split it into files of up to ${MAX_ROWS}.`);
        return;
      }
      setRows(transactions);
      if (skipped > 0) setNote(`${skipped} rows without a date or amount were left out.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const setCategory = (index, category) =>
    setRows(rows.map((row, i) => (i === index ? { ...row, category } : row)));

  const handleImport = async () => {
    setSaving(true);
    setError("");
    try {
      const { added, skipped } = await apiFetch("/api/transactions/import", {
        method: "POST",
        body: JSON.stringify({ ...account, rows, updateBalance }),
      });
      setRows([]);
      setNote("");
      onSaved(
        `${added} added.${skipped > 0 ? ` ${skipped} were already saved, so they were skipped.` : ""}`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="settingsForm">
      <p className="sectionHelper">
        Use a statement with a date, a description and an amount. Dates like 03/12/2026 are read
        as 3 December.{" "}
        <button
          type="button"
          className="linkBtn"
          onClick={() => downloadCsv("financeflow-template.csv", TEMPLATE)}
        >
          Download a template
        </button>
      </p>

      <AccountSelect
        id="import-account"
        label="Which account is this statement for?"
        cards={cards}
        account={account}
        onChange={onAccountChange}
      />

      <div className="inputGroup">
        <label htmlFor="csv-file">CSV file</label>
        <input id="csv-file" type="file" accept=".csv,text/csv" onChange={handleFile} />
      </div>

      <p className="errorMsg" role="alert">{error}</p>

      {rows.length > 0 && (
        <>
          <h3>Check {rows.length} transactions before adding them</h3>
          {note && <p className="sectionHelper">{note}</p>}

          <div className="previewTable">
            <table>
              <thead>
                <tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={index}>
                    <td>{formatDate(row.date)}</td>
                    <td>{row.description}</td>
                    <td>
                      <input
                        aria-label={`Category for ${row.description}`}
                        list="import-categories"
                        maxLength={60}
                        placeholder="Other"
                        value={row.category}
                        onChange={(e) => setCategory(index, e.target.value)}
                      />
                    </td>
                    <td className={row.type === "income" ? "positiveAmount" : ""}>
                      {row.type === "income" ? "+" : "-"}
                      {formatMoney(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <datalist id="import-categories">
            {categories.map(({ name }) => <option key={name} value={name} />)}
          </datalist>

          <label className="optionLabel">
            <input
              type="checkbox"
              checked={updateBalance}
              onChange={(e) => setUpdateBalance(e.target.checked)}
            />
            Update the balance too. Turn this off if the balance already includes these.
          </label>

          <div className="settingsActionRow">
            <button type="button" className="primaryBtn" onClick={handleImport} disabled={saving}>
              {saving ? "Adding..." : `Add ${rows.length} transactions`}
            </button>
            <button type="button" className="secondaryBtn" onClick={() => setRows([])}>Cancel</button>
          </div>
        </>
      )}
    </div>
  );
}
