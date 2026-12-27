import { useState } from "react";
import AdminPage from "../components/AdminPage";
import SortableTable from "../components/SortableTable";
import useAdminData from "../components/useAdminData";
import { formatDate, formatMoney } from "../../app/utils/format";

const COLUMNS = [
  { key: "user", label: "User" },
  { key: "description", label: "Description" },
  { key: "category", label: "Category" },
  {
    key: "amount",
    label: "Amount",
    align: "alignRight",
    render: ({ type, amount }) => (
      <strong className={type === "income" ? "positiveAmount" : ""}>
        {type === "income" ? "+" : "-"}
        {formatMoney(amount)}
      </strong>
    ),
  },
  { key: "source", label: "Paid with", render: ({ source }) => (source === "cash" ? "Cash" : "Card") },
  { key: "date", label: "Date", render: ({ date }) => formatDate(date) },
];

export default function AdminTransactions() {
  const { data, error } = useAdminData("/transactions");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");

  const term = search.trim().toLowerCase();
  const matches = (data || []).filter(
    (item) =>
      (type === "all" || item.type === type) &&
      [item.user, item.description, item.category].some((text) =>
        String(text).toLowerCase().includes(term)
      )
  );

  return (
    <AdminPage
      title="Transactions"
      subtitle="The newest 500, for viewing only."
      error={error}
      actions={
        <>
          <input
            type="search"
            className="admin-search-input"
            aria-label="Search transactions"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="admin-search-input admin-type-select"
            aria-label="Type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>
        </>
      }
    >
      <section className="admin-panel">
        <SortableTable
          columns={COLUMNS}
          rows={matches}
          initialSort={{ key: "date", direction: "desc" }}
          empty={data ? "No transactions match." : "Loading..."}
        />
      </section>
    </AdminPage>
  );
}
