import { Link } from "react-router-dom";
import AnimatedLogo from "./AnimatedLogo";

export default function Brand({ to = "/", logoOnly = false }) {
  return (
    <Link to={to} className="brand">
      <AnimatedLogo label={logoOnly ? "FinanceFlow" : undefined} />
      {!logoOnly && <span>FinanceFlow</span>}
    </Link>
  );
}
