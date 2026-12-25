import AdminSidebar from "./AdminSidebar";

export default function AdminPage({ title, subtitle, actions, error, children }) {
  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1 className="admin-page-title">{title}</h1>
            {subtitle && <p className="admin-page-subtitle">{subtitle}</p>}
          </div>
          {actions && <div className="admin-users-actions">{actions}</div>}
        </header>

        {error && <p className="pageAlert" role="alert">{error}</p>}
        {children}
      </main>
    </div>
  );
}
