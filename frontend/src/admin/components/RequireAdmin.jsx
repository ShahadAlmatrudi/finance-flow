import { Navigate, Outlet } from "react-router-dom";

function hasValidToken() {
  try {
    const token = localStorage.getItem("adminToken");
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload.role === "admin" && payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

// Only decides which page to show. The API checks the token itself on every request.
export default function RequireAdmin() {
  return hasValidToken() ? <Outlet /> : <Navigate to="/admin/login" replace />;
}
