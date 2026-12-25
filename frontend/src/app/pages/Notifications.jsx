import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAppData } from "../utils/storage";
import { apiFetch } from "../utils/api";
import AppSidebar from "../components/AppSidebar";

const BADGES = { budget: "badgeBudget", goal: "badgeGoal", setup: "badgeAccount" };

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getAppData().user) {
      navigate("/login");
      return;
    }

    apiFetch("/api/notifications")
      .then(setNotifications)
      .catch((err) => setError(`Could not load your notifications. ${err.message}`))
      .finally(() => setLoading(false));
  }, [navigate]);

  const setRead = async (ids, read) => {
    try {
      setNotifications(
        await apiFetch("/api/notifications/read", {
          method: "PUT",
          body: JSON.stringify({ ids, read }),
        })
      );
      setError("");
    } catch (err) {
      setError(`Your change was not saved. ${err.message}`);
    }
  };

  const unread = notifications.filter((item) => !item.read);

  return (
    <div className="appLayout">
      <AppSidebar />

      <main className="mainContent">
        <header className="topBar">
          <div>
            <h1 className="pageHeading">Notifications</h1>
            <p className="pageSubheading">
              {unread.length === 0 ? "You are up to date." : `${unread.length} unread`}
            </p>
          </div>
          {unread.length > 0 && (
            <button
              type="button"
              className="secondaryBtn"
              onClick={() => setRead(unread.map((item) => item.id), true)}
            >
              Mark all as read
            </button>
          )}
        </header>

        {error && <p className="pageAlert" role="alert">{error}</p>}

        <section className="dashboardPanel">
          {notifications.length === 0 ? (
            <div className="emptyPanelState">
              {loading
                ? "Loading..."
                : "Nothing needs your attention. You will see budget alerts and goal reminders here."}
            </div>
          ) : (
            notifications.map((item) => (
              <div key={item.id} className={`notificationItem ${item.read ? "read" : ""}`}>
                <div className="notificationLeft">
                  <span className={`notificationTypeBadge ${BADGES[item.type]}`}>{item.type}</span>
                  <div className="notificationContent">
                    <h3>{item.title}</h3>
                    <p>{item.message}</p>
                  </div>
                </div>
                <button
                  className="notificationActionBtn"
                  type="button"
                  onClick={() => setRead([item.id], !item.read)}
                >
                  {item.read ? "Mark unread" : "Mark read"}
                </button>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}
