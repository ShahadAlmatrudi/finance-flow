import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAppData, saveAppData } from "../utils/storage";
import { apiFetch } from "../utils/api";
import AuthLayout from "../components/AuthLayout";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      const appData = getAppData();

      appData.user = {
        ...data.user,
        token: data.token,
      };

      appData.isLoggedIn = true;
      saveAppData(appData);

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.status ? err.message : "Could not reach the server. Check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Log in" subtitle="Pick up where you left off.">
      <form className="mainForm" onSubmit={handleSubmit}>
        <div className="inputGroup">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="inputGroup">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <p className="errorMsg" role="alert">{error}</p>

        <button type="submit" className="primaryBtn fullBtn" disabled={loading}>
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="authSwitch">
        New here? <Link to="/signup" className="textLink">Create account</Link>
      </p>
      <p className="authSwitch">
        Managing the site? <Link to="/admin/login" className="textLink">Admin login</Link>
      </p>
    </AuthLayout>
  );
}
