import AdminPage from "../components/AdminPage";
import SortableTable from "../components/SortableTable";
import useAdminData from "../components/useAdminData";
import { formatMoney } from "../../app/utils/format";

const COLUMNS = [
  { key: "name", label: "Category", render: ({ name }) => <strong>{name}</strong> },
  { key: "budgets", label: "Users with a limit" },
  {
    key: "averageLimit",
    label: "Average limit",
    render: ({ averageLimit }) => (averageLimit ? formatMoney(averageLimit) : "None"),
  },
  { key: "transactions", label: "Transactions" },
  { key: "spent", label: "Total spent", render: ({ spent }) => formatMoney(spent) },
];

export default function AdminCategories() {
  const { data, error } = useAdminData("/categories");

  return (
    <AdminPage
      title="Categories"
      subtitle="Each user manages their own categories. This shows how they are used."
      error={error}
    >
      <section className="admin-panel">
        <SortableTable
          columns={COLUMNS}
          rows={data || []}
          initialSort={{ key: "spent", direction: "desc" }}
          empty={data ? "No categories yet." : "Loading..."}
        />
      </section>
    </AdminPage>
  );
}
