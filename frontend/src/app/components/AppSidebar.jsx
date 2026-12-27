import { useLayoutEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  HiOutlineArrowsRightLeft,
  HiOutlineBars3,
  HiOutlineBell,
  HiOutlineChartBar,
  HiOutlineChartPie,
  HiOutlineCreditCard,
  HiOutlineFlag,
  HiOutlineHome,
  HiOutlineUserCircle,
  HiOutlineXMark,
} from "react-icons/hi2";
import Brand from "./Brand";
import { getAppData } from "../utils/storage";
import { getInitials } from "../utils/format";

const LINKS = [
  { to: "/dashboard", label: "Dashboard", icon: HiOutlineHome },
  { to: "/transactions", label: "Transactions", icon: HiOutlineArrowsRightLeft },
  { to: "/budget", label: "Budget", icon: HiOutlineChartPie },
  { to: "/analytics", label: "Analytics", icon: HiOutlineChartBar },
  { to: "/cards", label: "Cards and cash", icon: HiOutlineCreditCard },
  { to: "/plans", label: "Plans", icon: HiOutlineFlag },
  { to: "/notifications", label: "Notifications", icon: HiOutlineBell },
  { to: "/profile-view", label: "Account settings", icon: HiOutlineUserCircle },
];

// Each page draws its own sidebar, so the last position is kept here.
let lastTop = null;

export default function AppSidebar() {
  const navRef = useRef(null);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const name = getAppData().user?.fullname || "User";

  useLayoutEffect(() => {
    const link = navRef.current.querySelector(".active");
    if (!link || !link.offsetHeight) return;
    const top = link.offsetTop;
    if (lastTop !== null && lastTop !== top) {
      link.style.setProperty("--from", `${lastTop - top}px`);
      link.classList.add("glide");
    }
    lastTop = top;
  }, []);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      localStorage.removeItem("financeFlowData");
      navigate("/login");
    }
  };

  return (
    <aside className={`sidebar ${open ? "isOpen" : ""}`}>
      <div className="sidebarHead">
        <Brand to="/dashboard" />
        <button
          type="button"
          className="menuBtn"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <HiOutlineXMark /> : <HiOutlineBars3 />}
        </button>
      </div>

      <div className="sidebarBody">
        <nav className="sidebarNav" aria-label="Main" ref={navRef}>
          {LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `navItem ${isActive ? "active" : ""}`}
              onClick={() => setOpen(false)}
            >
              <Icon aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebarUser">
          <div className="sidebarAvatar">{getInitials(name)}</div>
          <div>
            <p className="sidebarUserName">{name}</p>
            <button className="sidebarLogoutBtn" type="button" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
