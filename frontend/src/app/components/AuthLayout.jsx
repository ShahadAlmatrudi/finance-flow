import { Link } from "react-router-dom";
import AnimatedLogo from "./AnimatedLogo";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="authPage">
      <div className="authForm">
        <Link to="/" className="authLogo">
          <AnimatedLogo label="FinanceFlow" />
        </Link>
        <h1>{title}</h1>
        <p className="subtitle">{subtitle}</p>
        {children}
      </div>
    </main>
  );
}
