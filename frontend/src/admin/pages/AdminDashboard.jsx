import { Link } from "react-router-dom";
import AdminPage from "../components/AdminPage";
import useAdminData from "../components/useAdminData";
import BarChart from "../../app/components/BarChart";
import CountUp from "../../app/components/CountUp";
import { formatDate } from "../../app/utils/format";

const SERIES = [{ key: "count", label: "New users", color: "var(--accent)" }];

export default function AdminDashboard() {
  const { data, error } = useAdminData("/overview");

  return (
    <AdminPage title="Dashboard" error={error}>
      {!data && !error && <p className="admin-page-subtitle">Loading...</p>}

      {data && (
        <>
          <section className="admin-stats-grid">
            <div className="admin-stat-card">
              <p className="admin-stat-title">Users</p>
              <p className="admin-stat-value"><CountUp value={data.totalUsers} format={String} /></p>
              <p className="admin-stat-note">{data.suspendedUsers} suspended</p>
            </div>
            <div className="admin-stat-card">
              <p className="admin-stat-title">Transactions</p>
              <p className="admin-stat-value"><CountUp value={data.transactionCount} format={String} /></p>
              <p className="admin-stat-note">Since the start</p>
            </div>
            <div className="admin-stat-card">
              <p className="admin-stat-title">Transactions this month</p>
              <p className="admin-stat-value"><CountUp value={data.transactionsThisMonth} format={String} /></p>
              <p className="admin-stat-note">Across all users</p>
            </div>
          </section>

          <section className="admin-dashboard-grid">
            <div className="admin-panel">
              <div className="admin-panel-header"><h2>New users, last 6 months</h2></div>
              <BarChart rows={data.signups} series={SERIES} format={String} />
            </div>

            <div className="admin-panel">
              <div className="panelHeader">
                <h2>Newest users</h2>
                <Link to="/admin/users" className="textLink">See all</Link>
              </div>
              {data.newestUsers.length === 0 ? (
                <p className="admin-empty">No one has signed up yet.</p>
              ) : (
                <ul className="admin-action-list">
                  {data.newestUsers.map((user) => (
                    <li key={user._id} className="admin-action-item">
                      <strong>{user.fullname}</strong>
                      <p className="admin-action-time">Joined {formatDate(user.createdAt)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </>
      )}
    </AdminPage>
  );
}
