export function formatMoney(amount) {
  const value = Number(amount || 0);
  return `SAR ${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

export function formatDate(value) {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getInitials(name) {
  return (
    String(name || "")
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U"
  );
}

// "2026-12" becomes "Dec"
export function formatMonth(key) {
  return new Date(`${key}-15T00:00:00Z`).toLocaleDateString("en-US", { month: "short" });
}

// Today's date on this device, as 2026-12-31
export function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
