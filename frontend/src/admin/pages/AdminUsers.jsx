import { useState } from "react";
import AdminPage from "../components/AdminPage";
import SortableTable from "../components/SortableTable";
import useAdminData from "../components/useAdminData";
import { adminFetch } from "../../app/utils/api";
import { formatDate, getInitials } from "../../app/utils/format";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

export default function AdminUsers() {
  const { data: users, setData: setUsers, error, setError } = useAdminData("/users");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const changeStatus = async (user) => {
    const status = user.status === "active" ? "suspended" : "active";
    if (
      status === "suspended" &&
      !window.confirm(`Suspend ${user.fullname}? They will be logged out and cannot log in.`)
    ) {
      return;
    }

    try {
      const updated = await adminFetch(`/users/${user._id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      setUsers((current) => current.map((item) => (item._id === user._id ? updated : item)));
      setError("");
    } catch (err) {
      setError(`The status was not changed. ${err.message}`);
    }
  };

  const deleteUser = async (user) => {
    if (
      !window.confirm(
        `Delete ${user.fullname} and all their cards, budgets and transactions? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await adminFetch(`/users/${user._id}`, { method: "DELETE" });
      setUsers((current) => current.filter((item) => item._id !== user._id));
      setError("");
    } catch (err) {
      setError(`The user was not deleted. ${err.message}`);
    }
  };

  const term = search.trim().toLowerCase();
  const matches = (users || []).filter(
    (user) =>
      (filter === "all" || user.status === filter) &&
      (user.fullname.toLowerCase().includes(term) || user.email.toLowerCase().includes(term))
  );

  const columns = [
    {
      key: "fullname",
      label: "Name",
      render: (user) => (
        <div className="admin-user-cell">
          <span className="avatar">{getInitials(user.fullname)}</span>
          <span className="admin-user-name">{user.fullname}</span>
        </div>
      ),
    },
    { key: "email", label: "Email" },
    { key: "createdAt", label: "Joined", render: (user) => formatDate(user.createdAt) },
    {
      key: "status",
      label: "Status",
      render: (user) => (
        <span className={`admin-badge badge-${user.status}`}>
          {user.status === "active" ? "Active" : "Suspended"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      sortable: false,
      render: (user) => (
        <div className="admin-actions">
          <button type="button" className="edit-btn" onClick={() => changeStatus(user)}>
            {user.status === "active" ? "Suspend" : "Reactivate"}
          </button>
          <button type="button" className="delete-btn" onClick={() => deleteUser(user)}>Delete</button>
        </div>
      ),
    },
  ];

  return (
    <AdminPage
      title="Users"
      error={error}
      actions={
        <input
          type="search"
          className="admin-search-input"
          aria-label="Search users"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      }
    >
      <div className="admin-filters">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={`filter-btn ${filter === value ? "active" : ""}`}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <section className="admin-panel">
        <SortableTable
          columns={columns}
          rows={matches}
          initialSort={{ key: "createdAt", direction: "desc" }}
          empty={users ? "No users match." : "Loading..."}
        />
      </section>
    </AdminPage>
  );
}
