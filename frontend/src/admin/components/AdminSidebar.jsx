import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  HiOutlineArrowsRightLeft,
  HiOutlineChartBar,
  HiOutlineCog6Tooth,
  HiOutlineHome,
  HiOutlineMoon,
  HiOutlineSun,
  HiOutlineTag,
  HiOutlineUsers,
} from "react-icons/hi2";
import Brand from "../../app/components/Brand";

const LINKS = [
  { label: "Dashboard", path: "/admin/dashboard", icon: HiOutlineHome },
  { label: "Users", path: "/admin/users", icon: HiOutlineUsers },
  { label: "Transactions", path: "/admin/transactions", icon: HiOutlineArrowsRightLeft },
  { label: "Categories", path: "/admin/categories", icon: HiOutlineTag },
  { label: "Reports", path: "/admin/reports", icon: HiOutlineChartBar },
  { label: "Settings", path: "/admin/settings", icon: HiOutlineCog6Tooth },
];

export default function AdminSidebar() {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.body.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
    // Dark mode belongs to the admin area only.
    return () => document.body.classList.remove("dark");
  }, [darkMode]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("currentAdminEmail");
    navigate("/admin/login");
  };

  return (
    <aside className="admin-sidebar">
      <div>
        <Brand to="/admin/dashboard" />
        <p className="admin-sample-note">Admin panel, showing sample data</p>

        <nav className="admin-sidebar-nav" aria-label="Admin">
          {LINKS.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => `navItem ${isActive ? "active" : ""}`}
            >
              <Icon aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="admin-sidebar-footer">
        <button type="button" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? <HiOutlineSun /> : <HiOutlineMoon />}
          {darkMode ? "Light mode" : "Dark mode"}
        </button>
        <button type="button" onClick={handleLogout}>Log out</button>
      </div>
    </aside>
  );
}
