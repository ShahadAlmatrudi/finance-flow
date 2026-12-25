import { useEffect, useState } from "react";
import AdminSidebar from "../components/AdminSidebar";

const INIT_CATS = [
  { id: "CAT-001", name: "Groceries", type: "Expense", count: 125 },
  { id: "CAT-002", name: "Salary", type: "Income", count: 12 },
  { id: "CAT-003", name: "Utilities", type: "Expense", count: 48 },
  { id: "CAT-004", name: "Rent", type: "Expense", count: 12 },
  { id: "CAT-005", name: "Freelance", type: "Income", count: 8 },
  { id: "CAT-006", name: "Transportation", type: "Expense", count: 70 },
];

const inputStyle = {
  border: "1px solid var(--line)",
  borderRadius: 8,
  padding: "6px 10px",
  fontSize: 13,
  color: "var(--ink)",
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

const BTN = {
  primary: {
    background: "var(--blue)",
    color: "white",
    border: "none",
    padding: "6px 12px",
    borderRadius: 8,
    fontSize: 13,
    cursor: "pointer",
    fontWeight: 500,
  },
  danger: {
    background: "var(--coral-soft)",
    color: "var(--coral-ink)",
    border: "none",
    padding: "6px 12px",
    borderRadius: 8,
    fontSize: 13,
    cursor: "pointer",
    fontWeight: 500,
  },
  edit: {
    background: "var(--sky-soft)",
    color: "var(--blue-ink)",
    border: "none",
    padding: "6px 12px",
    borderRadius: 8,
    fontSize: 13,
    cursor: "pointer",
    fontWeight: 500,
  },
};

function Badge({ type }) {
  const map = {
    Income: { bg: "var(--mint-soft)", color: "var(--mint-ink)" },
    Expense: { bg: "var(--coral-soft)", color: "var(--coral-ink)" },
  };
  const s = map[type] || { bg: "var(--tint)", color: "var(--ink)" };

  return (
    <span
      style={{
        display: "inline-block",
        padding: "3px 10px",
        borderRadius: 20,
        fontSize: 13,
        fontWeight: 500,
        background: s.bg,
        color: s.color,
      }}
    >
      {type}
    </span>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 999,
      }}
    >
      <div style={{ background: "var(--surface)", padding: 24, borderRadius: 12, width: 340, border: "1px solid var(--line)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "var(--muted)" }}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function AdminCategories() {
  const [cats, setCats] = useState(() => {
    const s = localStorage.getItem("admin_cats");
    return s ? JSON.parse(s) : INIT_CATS;
  });
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [form, setForm] = useState({ name: "", type: "Expense" });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    localStorage.setItem("admin_cats", JSON.stringify(cats));
  }, [cats]);

  const addCat = () => {
    if (!form.name.trim()) {
      setFormError("Category name is required");
      return;
    }
    if (cats.find((c) => c.name.toLowerCase() === form.name.toLowerCase())) {
      setFormError("Category already exists");
      return;
    }

    setFormError("");
    const newId = `CAT-${String(cats.length + 1).padStart(3, "0")}`;
    setCats([...cats, { id: newId, name: form.name.trim(), type: form.type, count: 0 }]);
    setForm({ name: "", type: "Expense" });
    setShowAdd(false);
  };

  const saveEdit = () => {
    if (!editCat.name.trim()) {
      setFormError("Name required");
      return;
    }
    setFormError("");
    setCats(cats.map((c) => (c.id === editCat.id ? editCat : c)));
    setEditCat(null);
  };

  const deleteCat = (id) => setCats(cats.filter((c) => c.id !== id));
  const filtered = cats.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-main" role="main">
        <h1 className="admin-page-title">Category Management</h1>

        <div className="admin-content">
          <div style={{ background: "var(--surface)", borderRadius: 12, border: "1px solid var(--line)", overflow: "hidden" }}>
            <div
              style={{
                padding: "14px 16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottom: "1px solid var(--line)",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <input
                placeholder="Search categories…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ ...inputStyle, width: 200 }}
              />
              <button
                style={BTN.primary}
                onClick={() => {
                  setShowAdd(true);
                  setFormError("");
                }}
              >
                Add category
              </button>
            </div>

            <div className="admin-table-wrap"><table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Category ID", "Category Name", "Type", "Associated Transactions", "Actions"].map((h) => (
                    <th key={h} style={thStyle}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td style={tdStyle}>{c.id}</td>
                    <td style={tdStyle}>{c.name}</td>
                    <td style={tdStyle}>
                      <Badge type={c.type} />
                    </td>
                    <td style={tdStyle}>{c.count}</td>
                    <td style={tdStyle}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          style={BTN.edit}
                          onClick={() => {
                            setEditCat({ ...c });
                            setFormError("");
                          }}
                        >
                          Edit
                        </button>
                        <button style={BTN.danger} onClick={() => deleteCat(c.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ ...tdStyle, textAlign: "center", color: "var(--muted)" }}>
                      No categories found
                    </td>
                  </tr>
                )}
              </tbody>
            </table></div>

            {showAdd && (
              <Modal title="Add Category" onClose={() => setShowAdd(false)}>
                <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 4 }}>Category Name</label>
                <input
                  style={{ ...inputStyle, width: "100%", marginBottom: 10 }}
                  placeholder="e.g. Entertainment"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 4 }}>Type</label>
                <select
                  style={{ ...inputStyle, width: "100%", marginBottom: 14 }}
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option>Expense</option>
                  <option>Income</option>
                </select>
                {formError && <div style={{ color: "var(--coral-ink)", fontSize: 13, marginBottom: 10 }}>{formError}</div>}
                <div style={{ display: "flex", gap: 8 }}>
                  <button style={BTN.primary} onClick={addCat}>
                    Add
                  </button>
                  <button style={BTN.danger} onClick={() => setShowAdd(false)}>
                    Cancel
                  </button>
                </div>
              </Modal>
            )}

            {editCat && (
              <Modal title="Edit Category" onClose={() => setEditCat(null)}>
                <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 4 }}>Category Name</label>
                <input
                  style={{ ...inputStyle, width: "100%", marginBottom: 10 }}
                  value={editCat.name}
                  onChange={(e) => setEditCat({ ...editCat, name: e.target.value })}
                />
                <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 4 }}>Type</label>
                <select
                  style={{ ...inputStyle, width: "100%", marginBottom: 14 }}
                  value={editCat.type}
                  onChange={(e) => setEditCat({ ...editCat, type: e.target.value })}
                >
                  <option>Expense</option>
                  <option>Income</option>
                </select>
                {formError && <div style={{ color: "var(--coral-ink)", fontSize: 13, marginBottom: 10 }}>{formError}</div>}
                <div style={{ display: "flex", gap: 8 }}>
                  <button style={BTN.primary} onClick={saveEdit}>
                    Save
                  </button>
                  <button style={BTN.danger} onClick={() => setEditCat(null)}>
                    Cancel
                  </button>
                </div>
              </Modal>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}