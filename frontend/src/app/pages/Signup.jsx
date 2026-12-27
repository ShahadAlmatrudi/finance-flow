import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { saveUser } from "../utils/storage";
import { apiFetch } from "../utils/api";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";
import WakingNote from "../components/WakingNote";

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
  const [loading, setLoading] = useState(false);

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
    } else if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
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

    setLoading(true);

    try {
      const result = await apiFetch("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          fullname: fullname.trim(),
          email: email.trim(),
          password,
        }),
      });

      saveUser({ ...result.user, token: result.token });

      navigate("/onboarding");
    } catch (error) {
      setEmailError(
        error.status ? error.message : "Could not reach the server. Check your connection and try again."
      );
    } finally {
      setLoading(false);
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
          <PasswordInput
            id="password"
            autoComplete="new-password"
            aria-describedby="passwordHint"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={passwordError ? "inputError" : ""}
          />
          <p className="fieldHint" id="passwordHint">At least 8 characters</p>
          <p className="errorMsg">{passwordError}</p>
        </div>

        <div className="inputGroup">
          <label htmlFor="confirm">Confirm password</label>
          <PasswordInput
            id="confirm"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={confirmPasswordError ? "inputError" : ""}
          />
          <p className="errorMsg">{confirmPasswordError}</p>
        </div>

        <button type="submit" className="primaryBtn fullBtn" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </button>
        <WakingNote waiting={loading} />
      </form>

      <p className="authSwitch">
        Already have an account? <Link to="/login" className="textLink">Log in</Link>
      </p>
    </AuthLayout>
  );
}
