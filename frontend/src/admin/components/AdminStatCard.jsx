import { HiArrowDownRight, HiArrowUpRight } from "react-icons/hi2";

export default function AdminStatCard({ title, value, note, trend = "up" }) {
  return (
    <div className="admin-stat-card">
      <p className="admin-stat-title">{title}</p>
      <p className="admin-stat-value">{value}</p>
      <p className={`admin-stat-trend trend-${trend}`}>
        {trend === "up" ? <HiArrowUpRight /> : <HiArrowDownRight />}
        {note}
      </p>
    </div>
  );
}
