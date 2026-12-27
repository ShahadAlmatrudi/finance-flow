import { useState } from "react";
import AdminPage from "../components/AdminPage";
import useAdminData from "../components/useAdminData";
import { adminFetch } from "../../app/utils/api";

const EMPTY = { currentPassword: "", newPassword: "", confirmPassword: "" };

const FIELDS = [
  { name: "currentPassword", label: "Current password", autoComplete: "current-password" },
  { name: "newPassword", label: "New password, 12 characters or more", autoComplete: "new-password" },
  { name: "confirmPassword", label: "Confirm new password", autoComplete: "new-password" },
];

export default function AdminSettings() {
  const { data, setData, error, setError } = useAdminData("/settings");
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");

  const changeSignups = async (event) => {
    try {
      setData(
        await adminFetch("/settings", {
          method: "PUT",
          body: JSON.stringify({ allowSignups: event.target.checked }),
        })
      );
      setError("");
    } catch (err) {
      setError(`The setting was not saved. ${err.message}`);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setMessage("");
    setFormError("");

    if (form.newPassword.length < 12) return setFormError("Use at least 12 characters.");
    if (form.newPassword !== form.confirmPassword) {
      return setFormError("The new passwords do not match.");
    }

    try {
      const { token } = await adminFetch("/password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
      });
      localStorage.setItem("adminToken", token);
      setForm(EMPTY);
      setMessage("Password changed. Other admin sessions were logged out.");
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <AdminPage title="Settings" error={error}>
      <section className="admin-panel admin-settings-panel">
        <div className="toggleSettingRow">
          <div>
            <h3>Allow new accounts</h3>
            <p>When this is off, the sign up form stops accepting people. Current users are not affected.</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              aria-label="Allow new accounts"
              checked={data?.allowSignups ?? true}
              disabled={!data}
              onChange={changeSignups}
            />
            <span className="slider" />
          </label>
        </div>
      </section>

      <section className="admin-panel admin-settings-panel">
        <div className="admin-panel-header"><h2>Change admin password</h2></div>
        <form className="settingsForm" onSubmit={changePassword}>
          {FIELDS.map(({ name, label, autoComplete }) => (
            <div className="inputGroup" key={name}>
              <label htmlFor={name}>{label}</label>
              <input
                id={name}
                type="password"
                autoComplete={autoComplete}
                value={form[name]}
                onChange={(e) => setForm({ ...form, [name]: e.target.value })}
              />
            </div>
          ))}
          <p className="errorMsg" role="alert">{formError}</p>
          <div className="settingsActionRow">
            <button type="submit" className="admin-primary-btn">Change password</button>
          </div>
          <p className="settingsSuccessMsg" role="status">{message}</p>
        </form>
      </section>
    </AdminPage>
  );
}
