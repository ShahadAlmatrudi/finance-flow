import { useState } from "react";
import AdminSidebar from "../components/AdminSidebar";

const INIT_TRANSACTIONS = [
  { id: "TXN-001", user: "Alice Johnson", amount: 150, type: "Income", status: "Completed", date: "2023-10-26" },
  { id: "TXN-002", user: "Bob Williams", amount: -25.5, type: "Expense", status: "Pending", date: "2023-10-26" },
  { id: "TXN-003", user: "Charlie Davis", amount: 75, type: "Income", status: "Completed", date: "2023-10-25" },
  { id: "TXN-004", user: "Diana Prince", amount: -120, type: "Expense", status: "Failed", date: "2023-10-25" },
  { id: "TXN-005", user: "Eve Adams", amount: 200, type: "Transfer", status: "Completed", date: "2023-10-24" },
  { id: "TXN-006", user: "Frank Green", amount: -30, type: "Expense", status: "Completed", date: "2023-10-24" },
  { id: "TXN-007", user: "Grace Hall", amount: 500, type: "Income", status: "Pending", date: "2023-10-23" },
];

const inputStyle = {
  border: "1px solid var(--line)",
  borderRadius: 8,
  padding: "6px 10px",
  fontSize: 13,
  color: "var(--ink)",
};

export default function AdminReports() {
  const [txns] = useState(() => {
    const s = localStorage.getItem("admin_txns");
    return s ? JSON.parse(s) : INIT_TRANSACTIONS;
  });
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const filtered = txns.filter((t) => {
    if (fromDate && t.date < fromDate) return false;
    if (toDate && t.date > toDate) return false;
    return true;
  });

  const exportCSV = () => {
    const headers = ["ID", "User", "Amount", "Type", "Status", "Date"];
    const rows = filtered.map((t) => [t.id, t.user, t.amount, t.type, t.status, t.date]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyIncome = Array(12).fill(0);
  const monthlyExpense = Array(12).fill(0);

  txns.forEach((t) => {
    const m = new Date(t.date).getMonth();
    if (isNaN(m)) return;
    if (t.amount > 0) monthlyIncome[m] += t.amount;
    else monthlyExpense[m] += Math.abs(t.amount);
  });

  const maxVal = Math.max(...monthlyIncome, ...monthlyExpense, 1);

  const top5 = [
    { name: "Groceries", pct: "25%", color: "#2450a8" },
    { name: "Rent", pct: "20%", color: "#3a72e8" },
    { name: "Utilities", pct: "15%", color: "#9dbdf5" },
    { name: "Transportation", pct: "10%", color: "#ffc24b" },
    { name: "Dining Out", pct: "8%", color: "#ee6f57" },
    { name: "Other", pct: "22%", color: "#7b5fd6" },
  ];

  const card = {
    background: "var(--surface)",
    borderRadius: 12,
    padding: 20,
    border: "1px solid var(--line)",
    marginBottom: 16,
  };

  const thStyle = {
    textAlign: "left",
    padding: "12px 16px",
    fontSize: 13,
    color: "var(--muted)",
    borderBottom: "1px solid var(--line)",
    background: "var(--tint)",
  };

  const tdStyle = {
    padding: "13px 16px",
    fontSize: 13,
    borderBottom: "1px solid var(--line)",
    color: "var(--ink)",
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-main" role="main">
        <h1 className="admin-page-title">Financial Reports & Analytics</h1>

        <div className="admin-content">
          <div style={{ ...card, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <label style={{ fontSize: 13, color: "var(--muted)" }}>From:</label>
              <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} style={inputStyle} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <label style={{ fontSize: 13, color: "var(--muted)" }}>To:</label>
              <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} style={inputStyle} />
            </div>
            <select style={inputStyle}>
              <option>All Reports</option>
            </select>
            <button
              style={{
                background: "var(--blue)",
                color: "white",
                border: "none",
                padding: "7px 14px",
                borderRadius: 8,
                fontSize: 13,
                cursor: "pointer",
                fontWeight: 500,
              }}
              onClick={exportCSV}
            >
              Export to CSV
            </button>
            <button
              style={{
                background: "var(--blue)",
                color: "white",
                border: "none",
                padding: "7px 14px",
                borderRadius: 8,
                fontSize: 13,
                cursor: "pointer",
                fontWeight: 500,
              }}
              onClick={() => {
                setFromDate("");
                setToDate("");
              }}
            >
              Clear dates
            </button>
          </div>

          <div className="report-grid">
            <div style={card}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Monthly Income vs. Expense</div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 130, marginBottom: 8 }}>
                {months.map((m, i) => (
                  <div key={m} style={{ flex: 1, height: "100%", display: "flex", gap: 2, alignItems: "flex-end" }}>
                    <div
                      style={{
                        flex: 1,
                        height: `${(monthlyIncome[i] / maxVal) * 100}%`,
                        background: "var(--mint)",
                        borderRadius: "3px 3px 0 0",
                        minHeight: monthlyIncome[i] > 0 ? 4 : 0,
                      }}
                    />
                    <div
                      style={{
                        flex: 1,
                        height: `${(monthlyExpense[i] / maxVal) * 100}%`,
                        background: "var(--coral)",
                        borderRadius: "3px 3px 0 0",
                        minHeight: monthlyExpense[i] > 0 ? 4 : 0,
                      }}
                    />
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                {months.map((m) => (
                  <div key={m} style={{ flex: 1, fontSize: 9, color: "var(--muted)", textAlign: "center" }}>
                    {m}
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 30, marginTop: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 12, height: 12, background: "var(--mint)", borderRadius: 3 }} />
                  <span style={{ fontSize: 13, fontWeight: 500, color: "var(--ink)" }}>Income</span>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 12, height: 12, background: "var(--coral)", borderRadius: 3 }} />
                  <span style={{ fontSize: 13, fontWeight: 500, color: "var(--ink)" }}>Expense</span>
                </div>
              </div>
            </div>

            <div style={card}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Spending by category</div>
              {top5.map(({ name, pct, color }) => (
                <div key={name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--ink)", marginBottom: 10 }}>
                  <span style={{ width: 12, height: 12, borderRadius: 4, background: color, display: "inline-block" }} />
                  <span style={{ flex: 1 }}>{name}</span>
                  <span style={{ fontWeight: 600, color: "var(--ink)" }}>{pct}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...card, padding: 0, overflow: "hidden" }}>
            <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--line)", fontSize: 14, fontWeight: 600 }}>
              Recent User Activity
            </div>

            <div className="admin-table-wrap"><table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["User ID", "Username", "Action"].map((h) => (
                    <th key={h} style={thStyle}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ["USR-001", "Alice Johnson", "Logged in"],
                  ["USR-002", "Bob Williams", "Added new transaction"],
                  ["USR-001", "Alice Johnson", "Updated profile"],
                  ["USR-003", "Charlie Davis", "Viewed reports"],
                  ["USR-002", "Bob Williams", "Logged out"],
                ].map(([id, u, a]) => (
                  <tr key={id + a}>
                    <td style={tdStyle}>{id}</td>
                    <td style={tdStyle}>{u}</td>
                    <td style={tdStyle}>{a}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </div>
        </div>
      </div>
    </div>
  );
}