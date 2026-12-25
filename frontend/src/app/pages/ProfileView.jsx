import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAppData, saveUser } from "../utils/storage";
import { apiFetch } from "../utils/api";
import { getInitials } from "../utils/format";
import AppSidebar from "../components/AppSidebar";

export default function ProfileView() {
  const navigate = useNavigate();


  const [profileSummaryAvatar, setProfileSummaryAvatar] = useState("U");
  const [profileSummaryName, setProfileSummaryName] = useState("User Name");
  const [profileSummaryEmail, setProfileSummaryEmail] = useState("user@email.com");
  const [summaryOccupation, setSummaryOccupation] = useState("Not set");
  const [summaryIncomeRange, setSummaryIncomeRange] = useState("Not set");
  const [summaryCountry, setSummaryCountry] = useState("Not set");

  const [editFullname, setEditFullname] = useState("");
  const [editEmail, setEditEmail] = useState("");

  const [editAge, setEditAge] = useState("");
  const [editCountry, setEditCountry] = useState("");
  const [editOccupation, setEditOccupation] = useState("");
  const [editSalaryRange, setEditSalaryRange] = useState("");
  const [editIncomeFrequency, setEditIncomeFrequency] = useState("");
  const [editIncomeSource, setEditIncomeSource] = useState("");
  const [editObligationType, setEditObligationType] = useState("");
  const [editObligationAmount, setEditObligationAmount] = useState("");

  const [budgetAlerts, setBudgetAlerts] = useState(true);

  const [editFullnameError, setEditFullnameError] = useState("");
  const [editEmailError, setEditEmailError] = useState("");

  const [editAgeError, setEditAgeError] = useState("");
  const [editCountryError, setEditCountryError] = useState("");
  const [editOccupationError, setEditOccupationError] = useState("");
  const [editSalaryRangeError, setEditSalaryRangeError] = useState("");
  const [editIncomeFrequencyError, setEditIncomeFrequencyError] = useState("");
  const [editIncomeSourceError, setEditIncomeSourceError] = useState("");
  const [editObligationTypeError, setEditObligationTypeError] = useState("");
  const [editObligationAmountError, setEditObligationAmountError] = useState("");

  const [goalReminders, setGoalReminders] = useState(true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState("");
  const [pageError, setPageError] = useState("");

  const [accountSuccessMsg, setAccountSuccessMsg] = useState("");
  const [financialSuccessMsg, setFinancialSuccessMsg] = useState("");
  const [preferencesSuccessMsg, setPreferencesSuccessMsg] = useState("");

  const showUser = (user) => {
    const profile = user.profile || {};

    setProfileSummaryAvatar(getInitials(user.fullname));
    setProfileSummaryName(user.fullname);
    setProfileSummaryEmail(user.email);
    setSummaryOccupation(profile.occupation || "Not set");
    setSummaryIncomeRange(profile.salaryRange || "Not set");
    setSummaryCountry(profile.country || "Not set");
  };

  useEffect(() => {
    if (!getAppData().user) {
      navigate("/login");
      return;
    }

    const load = async () => {
      try {
        const { user } = await apiFetch("/api/users/me");
        const profile = user.profile || {};

        showUser(user);
        setEditFullname(user.fullname);
        setEditEmail(user.email);

        setEditAge(profile.age || "");
        setEditCountry(profile.country || "");
        setEditOccupation(profile.occupation || "");
        setEditSalaryRange(profile.salaryRange || "");
        setEditIncomeFrequency(profile.incomeFrequency || "");
        setEditIncomeSource(profile.incomeSource || "");
        setEditObligationType(profile.obligationType || "");
        setEditObligationAmount(profile.obligationAmount ?? "");

        setBudgetAlerts(user.settings?.budgetAlerts ?? true);
        setGoalReminders(user.settings?.goalReminders ?? true);
      } catch (error) {
        setPageError(`Could not load your account. ${error.message}`);
      }
    };

    load();
  }, [navigate]);

  const clearAccountErrors = () => {
    setEditFullnameError("");
    setEditEmailError("");
  };

  const clearFinancialErrors = () => {
    setEditAgeError("");
    setEditCountryError("");
    setEditOccupationError("");
    setEditSalaryRangeError("");
    setEditIncomeFrequencyError("");
    setEditIncomeSourceError("");
    setEditObligationTypeError("");
    setEditObligationAmountError("");
  };

  const handleAccountSubmit = async (event) => {
    event.preventDefault();
    clearAccountErrors();
    setAccountSuccessMsg("");

    let isValid = true;

    if (editFullname.trim() === "") {
      setEditFullnameError("Full name is required.");
      isValid = false;
    }

    if (editEmail.trim() === "") {
      setEditEmailError("Email is required.");
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail.trim())) {
      setEditEmailError("Enter an email like name@example.com.");
      isValid = false;
    }

    if (!isValid) return;

    try {
      const result = await apiFetch("/api/users/me", {
        method: "PUT",
        body: JSON.stringify({ fullname: editFullname.trim(), email: editEmail.trim() }),
      });

      saveUser({
        ...getAppData().user,
        fullname: result.user.fullname,
        email: result.user.email,
      });

      setAccountSuccessMsg("Account information saved.");
      showUser(result.user);
    } catch (error) {
      setEditEmailError(error.message);
    }
  };

  const handleFinancialSubmit = async (event) => {
    event.preventDefault();
    clearFinancialErrors();
    setFinancialSuccessMsg("");

    let isValid = true;

    if (String(editAge).trim() === "") {
      setEditAgeError("Age is required.");
      isValid = false;
    } else if (Number(editAge) < 16) {
      setEditAgeError("Age must be 16 or older.");
      isValid = false;
    }

    if (editCountry === "") {
      setEditCountryError("Please select your country.");
      isValid = false;
    }

    if (editOccupation === "") {
      setEditOccupationError("Please select your occupation.");
      isValid = false;
    }

    if (editSalaryRange === "") {
      setEditSalaryRangeError("Please select your income range.");
      isValid = false;
    }

    if (editIncomeFrequency === "") {
      setEditIncomeFrequencyError("Please select your income frequency.");
      isValid = false;
    }

    if (editIncomeSource === "") {
      setEditIncomeSourceError("Please select your primary income source.");
      isValid = false;
    }

    if (editObligationType === "") {
      setEditObligationTypeError("Please select your financial obligation.");
      isValid = false;
    }

    if (String(editObligationAmount).trim() === "") {
      setEditObligationAmountError("Obligation amount is required.");
      isValid = false;
    } else if (Number(editObligationAmount) < 0) {
      setEditObligationAmountError("Amount cannot be negative.");
      isValid = false;
    }

    if (!isValid) return;

    const profile = {
      age: Number(editAge),
      country: editCountry,
      occupation: editOccupation,
      salaryRange: editSalaryRange,
      incomeFrequency: editIncomeFrequency,
      incomeSource: editIncomeSource,
      obligationType: editObligationType,
      obligationAmount: Number(editObligationAmount),
    };

    try {
      const { user } = await apiFetch("/api/users/profile", {
        method: "PUT",
        body: JSON.stringify(profile),
      });
      setFinancialSuccessMsg("Financial profile saved.");
      showUser(user);
    } catch (error) {
      setEditObligationAmountError(error.message);
    }
  };

  const handlePreferencesSubmit = async (event) => {
    event.preventDefault();
    setPreferencesSuccessMsg("");

    try {
      await apiFetch("/api/users/settings", {
        method: "PUT",
        body: JSON.stringify({ budgetAlerts, goalReminders }),
      });
      setPreferencesSuccessMsg("Preferences saved.");
    } catch (error) {
      setPageError(`Your preferences were not saved. ${error.message}`);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccessMsg("");

    if (newPassword.length < 8) {
      setPasswordError("Use at least 8 characters for the new password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    try {
      const { token } = await apiFetch("/api/users/password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      saveUser({ ...getAppData().user, token });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccessMsg("Password changed. Other devices were logged out.");
    } catch (error) {
      setPasswordError(error.message);
    }
  };

  return (
    <div className="appPageBody">
      <div className="appLayout">
        <AppSidebar />

        <main className="mainContent">
          <header className="topBar">
            <div>
              <h1 className="pageHeading">Account Settings</h1>
              <p className="pageSubheading">
                Manage your personal details, financial profile, and preferences.
              </p>
            </div>
          </header>

          {pageError && <p className="pageAlert" role="alert">{pageError}</p>}

          <section className="settingsTopGrid">
            <article className="dashboardPanel profileSummaryPanel">
              <div className="profileSummaryHeader">
                <div className="profileSummaryAvatar">
                  {profileSummaryAvatar}
                </div>
                <div>
                  <h2>{profileSummaryName}</h2>
                  <p>{profileSummaryEmail}</p>
                </div>
              </div>

              <div className="profileSummaryStats">
                <div className="profileSummaryStat">
                  <span className="profileSummaryLabel">Occupation</span>
                  <strong>{summaryOccupation}</strong>
                </div>

                <div className="profileSummaryStat">
                  <span className="profileSummaryLabel">Income Range</span>
                  <strong>{summaryIncomeRange}</strong>
                </div>

                <div className="profileSummaryStat">
                  <span className="profileSummaryLabel">Country</span>
                  <strong>{summaryCountry}</strong>
                </div>
              </div>
            </article>

            <article className="dashboardPanel preferencesPanel">
              <div className="panelHeader">
                <h2>Preferences</h2>
              </div>

              <form onSubmit={handlePreferencesSubmit} className="settingsForm">
                <div className="toggleSettingRow">
                  <div>
                    <h3>Budget Alerts</h3>
                    <p>
                      Get alerts when spending approaches your category limits.
                    </p>
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={budgetAlerts}
                      onChange={(e) => setBudgetAlerts(e.target.checked)}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="toggleSettingRow">
                  <div>
                    <h3>Goal Reminders</h3>
                    <p>
                      A reminder when you have not saved for a goal this month.
                    </p>
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={goalReminders}
                      onChange={(e) => setGoalReminders(e.target.checked)}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="settingsActionRow">
                  <button type="submit" className="primaryBtn smallBtn">
                    Save Preferences
                  </button>
                </div>

                <p className="settingsSuccessMsg">{preferencesSuccessMsg}</p>
              </form>
            </article>
          </section>

          <section className="settingsBottomGrid">
            <article className="dashboardPanel">
              <div className="panelHeader">
                <h2>Account Information</h2>
              </div>

              <form onSubmit={handleAccountSubmit} className="settingsForm">
                <div className="settingsGrid">
                  <div className="inputGroup">
                    <label htmlFor="editFullname">Full Name</label>
                    <input
                      type="text"
                      id="editFullname"
                      placeholder="Enter full name"
                      value={editFullname}
                      onChange={(e) => {
                        setEditFullname(e.target.value);
                        setEditFullnameError("");
                      }}
                      className={editFullnameError ? "inputError" : ""}
                    />
                    <small className="errorMsg">{editFullnameError}</small>
                  </div>

                  <div className="inputGroup">
                    <label htmlFor="editEmail">Email</label>
                    <input
                      type="text"
                      id="editEmail"
                      placeholder="Enter email"
                      value={editEmail}
                      onChange={(e) => {
                        setEditEmail(e.target.value);
                        setEditEmailError("");
                      }}
                      className={editEmailError ? "inputError" : ""}
                    />
                    <small className="errorMsg">{editEmailError}</small>
                  </div>
                </div>

                <div className="settingsActionRow">
                  <button type="submit" className="primaryBtn smallBtn">
                    Save Account Info
                  </button>
                </div>

                <p className="settingsSuccessMsg">{accountSuccessMsg}</p>
              </form>

              <h2 className="panelSubheading">Change Password</h2>
              <form onSubmit={handlePasswordSubmit} className="settingsForm">
                <div className="inputGroup">
                  <label htmlFor="currentPassword">Current Password</label>
                  <input
                    type="password"
                    id="currentPassword"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>

                <div className="inputGroup">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    type="password"
                    id="newPassword"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>

                <div className="inputGroup">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>

                <p className="errorMsg" role="alert">{passwordError}</p>
                <div className="settingsActionRow">
                  <button type="submit" className="primaryBtn smallBtn">Change Password</button>
                </div>
                <p className="settingsSuccessMsg">{passwordSuccessMsg}</p>
              </form>
            </article>

            <article className="dashboardPanel">
              <div className="panelHeader">
                <h2>Financial Profile</h2>
              </div>

              <form onSubmit={handleFinancialSubmit} className="settingsForm">
                <div className="settingsGrid">
                  <div className="inputGroup">
                    <label htmlFor="editAge">Age</label>
                    <input
                      type="number"
                      id="editAge"
                      placeholder="Enter age"
                      value={editAge}
                      onChange={(e) => {
                        setEditAge(e.target.value);
                        setEditAgeError("");
                      }}
                      className={editAgeError ? "inputError" : ""}
                    />
                    <small className="errorMsg">{editAgeError}</small>
                  </div>

                  <div className="inputGroup">
                    <label htmlFor="editCountry">Country</label>
                    <select
                      id="editCountry"
                      value={editCountry}
                      onChange={(e) => {
                        setEditCountry(e.target.value);
                        setEditCountryError("");
                      }}
                      className={editCountryError ? "inputError" : ""}
                    >
                      <option value="">Select your country</option>
                      <option>Saudi Arabia</option>
                      <option>UAE</option>
                      <option>Kuwait</option>
                      <option>Qatar</option>
                      <option>Bahrain</option>
                      <option>Other</option>
                    </select>
                    <small className="errorMsg">{editCountryError}</small>
                  </div>
                </div>

                <div className="settingsGrid">
                  <div className="inputGroup">
                    <label htmlFor="editOccupation">Occupation</label>
                    <select
                      id="editOccupation"
                      value={editOccupation}
                      onChange={(e) => {
                        setEditOccupation(e.target.value);
                        setEditOccupationError("");
                      }}
                      className={editOccupationError ? "inputError" : ""}
                    >
                      <option value="">Select your occupation</option>
                      <option>Student</option>
                      <option>Employed</option>
                      <option>Self-employed</option>
                      <option>Business Owner</option>
                      <option>Freelancer</option>
                      <option>Unemployed</option>
                      <option>Retired</option>
                    </select>
                    <small className="errorMsg">{editOccupationError}</small>
                  </div>

                  <div className="inputGroup">
                    <label htmlFor="editSalaryRange">
                      Monthly Income Range
                    </label>
                    <select
                      id="editSalaryRange"
                      value={editSalaryRange}
                      onChange={(e) => {
                        setEditSalaryRange(e.target.value);
                        setEditSalaryRangeError("");
                      }}
                      className={editSalaryRangeError ? "inputError" : ""}
                    >
                      <option value="">Select your income range</option>
                      <option>Less than SAR 1,000</option>
                      <option>SAR 1,000 - SAR 3,000</option>
                      <option>SAR 3,001 - SAR 5,000</option>
                      <option>SAR 5,001 - SAR 10,000</option>
                      <option>SAR 10,000+</option>
                    </select>
                    <small className="errorMsg">{editSalaryRangeError}</small>
                  </div>
                </div>

                <div className="settingsGrid">
                  <div className="inputGroup">
                    <label htmlFor="editIncomeFrequency">
                      Income Frequency
                    </label>
                    <select
                      id="editIncomeFrequency"
                      value={editIncomeFrequency}
                      onChange={(e) => {
                        setEditIncomeFrequency(e.target.value);
                        setEditIncomeFrequencyError("");
                      }}
                      className={editIncomeFrequencyError ? "inputError" : ""}
                    >
                      <option value="">Select income frequency</option>
                      <option>Monthly</option>
                      <option>Weekly</option>
                      <option>Irregular</option>
                    </select>
                    <small className="errorMsg">
                      {editIncomeFrequencyError}
                    </small>
                  </div>

                  <div className="inputGroup">
                    <label htmlFor="editIncomeSource">
                      Primary Income Source
                    </label>
                    <select
                      id="editIncomeSource"
                      value={editIncomeSource}
                      onChange={(e) => {
                        setEditIncomeSource(e.target.value);
                        setEditIncomeSourceError("");
                      }}
                      className={editIncomeSourceError ? "inputError" : ""}
                    >
                      <option value="">Select primary income source</option>
                      <option>Salary</option>
                      <option>Business</option>
                      <option>Freelance</option>
                      <option>Allowance / Family Support</option>
                      <option>Investments</option>
                      <option>Other</option>
                    </select>
                    <small className="errorMsg">{editIncomeSourceError}</small>
                  </div>
                </div>

                <div className="settingsGrid">
                  <div className="inputGroup">
                    <label htmlFor="editObligationType">
                      Main Financial Obligation
                    </label>
                    <select
                      id="editObligationType"
                      value={editObligationType}
                      onChange={(e) => {
                        setEditObligationType(e.target.value);
                        setEditObligationTypeError("");
                      }}
                      className={editObligationTypeError ? "inputError" : ""}
                    >
                      <option value="">Select obligation type</option>
                      <option>Rent</option>
                      <option>Loan Payment</option>
                      <option>Credit Card Debt</option>
                      <option>Family Support</option>
                      <option>Utilities</option>
                      <option>Other</option>
                    </select>
                    <small className="errorMsg">
                      {editObligationTypeError}
                    </small>
                  </div>

                  <div className="inputGroup">
                    <label htmlFor="editObligationAmount">
                      Obligation Amount
                    </label>
                    <input
                      type="number"
                      id="editObligationAmount"
                      placeholder="Enter amount"
                      value={editObligationAmount}
                      onChange={(e) => {
                        setEditObligationAmount(e.target.value);
                        setEditObligationAmountError("");
                      }}
                      className={editObligationAmountError ? "inputError" : ""}
                    />
                    <small className="errorMsg">
                      {editObligationAmountError}
                    </small>
                  </div>
                </div>

                <div className="settingsActionRow">
                  <button type="submit" className="primaryBtn smallBtn">
                    Save Financial Profile
                  </button>
                </div>

                <p className="settingsSuccessMsg">{financialSuccessMsg}</p>
              </form>
            </article>
          </section>
        </main>
      </div>
    </div>
  );
}
