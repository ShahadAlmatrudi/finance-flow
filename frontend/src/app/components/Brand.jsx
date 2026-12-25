import { Link } from "react-router-dom";
import mark from "../assets/financeflow-mark.png";

export default function Brand({ to = "/" }) {
  return (
    <Link to={to} className="brand">
      <img src={mark} alt="" />
      <span>FinanceFlow</span>
    </Link>
  );
}
