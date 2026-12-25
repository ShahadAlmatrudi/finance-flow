// The browser only remembers who is logged in. Everything else is on the server.
const STORAGE_KEY = "financeFlowData";

export function getAppData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { user: null };
  } catch {
    return { user: null };
  }
}

export function saveUser(user) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ user }));
}
