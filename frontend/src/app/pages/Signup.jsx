import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAppData, saveAppData } from "../utils/storage";
import { apiFetch } from "../utils/api";
import AuthLayout from "../components/AuthLayout";

export default function Signup() {
  const navigate = useNavigate();

  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [fullnameError, setFullnameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  const clearErrors = () => {
    setFullnameError("");
    setEmailError("");
    setPasswordError("");
    setConfirmPasswordError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearErrors();

    let isValid = true;

    if (fullname.trim() === "") {
      setFullnameError("Full name is required.");
      isValid = false;
    }

    if (email.trim() === "") {
      setEmailError("Email is required.");
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError("Enter an email like name@example.com.");
      isValid = false;
    }

    if (password.trim() === "") {
      setPasswordError("Password is required.");
      isValid = false;
    } else if (password.trim().length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      isValid = false;
    }

    if (confirmPassword.trim() === "") {
      setConfirmPasswordError("Please confirm your password.");
      isValid = false;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match.");
      isValid = false;
    }

    if (!isValid) return;

    try {
      const result = await apiFetch("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          fullname: fullname.trim(),
          email: email.trim(),
          password: password.trim(),
        }),
      });

      const data = getAppData();

      data.user = { ...result.user, token: result.token };

      data.isLoggedIn = true;
      saveAppData(data);

      navigate("/onboarding");
    } catch (error) {
      setEmailError(
        error.status ? error.message : "Could not reach the server. Check your connection and try again."
      );
    }
  };

  return (
    <AuthLayout title="Create account" subtitle="It takes a minute, then you set up your first budget.">
      <form className="mainForm" onSubmit={handleSubmit} noValidate>
        <div className="inputGroup">
          <label htmlFor="fullname">Full name</label>
          <input
            id="fullname"
            type="text"
            autoComplete="name"
            value={fullname}
            onChange={(e) => setFullname(e.target.value)}
            className={fullnameError ? "inputError" : ""}
          />
          <p className="errorMsg">{fullnameError}</p>
        </div>

        <div className="inputGroup">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={emailError ? "inputError" : ""}
          />
          <p className="errorMsg">{emailError}</p>
        </div>

        <div className="inputGroup">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={passwordError ? "inputError" : ""}
          />
          <p className="errorMsg">{passwordError}</p>
        </div>

        <div className="inputGroup">
          <label htmlFor="confirm">Confirm password</label>
          <input
            id="confirm"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={confirmPasswordError ? "inputError" : ""}
          />
          <p className="errorMsg">{confirmPasswordError}</p>
        </div>

        <button type="submit" className="primaryBtn fullBtn">Create account</button>
      </form>

      <p className="authSwitch">
        Already have an account? <Link to="/login" className="textLink">Log in</Link>
      </p>
    </AuthLayout>
  );
}
