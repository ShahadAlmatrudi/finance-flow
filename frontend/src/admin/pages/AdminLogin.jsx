import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { adminLogin } from "../../app/utils/api";
import AuthLayout from "../../app/components/AuthLayout";
import PasswordInput from "../../app/components/PasswordInput";
import WakingNote from "../../app/components/WakingNote";

function AdminLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
      general: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const { token } = await adminLogin(formData);
      localStorage.setItem("adminToken", token);
      localStorage.setItem("currentAdminEmail", formData.email.trim());
      navigate("/admin/dashboard");
    } catch (error) {
      setErrors({
        general: error.status
          ? error.message
          : "Could not reach the server. Check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Admin login" subtitle="For the FinanceFlow team only.">
      <form className="mainForm" onSubmit={handleSubmit} noValidate>
        <div className="inputGroup">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            autoComplete="username"
            value={formData.email}
            onChange={handleChange}
            className={errors.email ? "inputError" : ""}
          />
          <p className="errorMsg">{errors.email}</p>
        </div>

        <div className="inputGroup">
          <label htmlFor="password">Password</label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            className={errors.password ? "inputError" : ""}
          />
          <p className="errorMsg">{errors.password}</p>
        </div>

        <p className="errorMsg" role="alert">{errors.general}</p>

        <button type="submit" className="primaryBtn fullBtn" disabled={loading}>
          {loading ? "Logging in..." : "Log in"}
        </button>
        <WakingNote waiting={loading} />
      </form>

      <p className="authSwitch">
        Not an admin? <Link to="/login" className="textLink">User login</Link>
      </p>
    </AuthLayout>
  );
}

export default AdminLogin;
