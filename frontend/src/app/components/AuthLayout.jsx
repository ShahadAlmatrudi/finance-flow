import Brand from "./Brand";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="authLayout">
      <main className="authMain">
        <Brand />
        <div className="authForm">
          <h1>{title}</h1>
          <p className="subtitle">{subtitle}</p>
          {children}
        </div>
      </main>

      <div className="authArt" aria-hidden="true">
        <svg viewBox="0 0 600 900" preserveAspectRatio="xMidYMid slice">
          <path d="M0,240 C300,240 260,40 600,40 L600,220 C260,220 300,420 0,420 Z" fill="#3a72e8" />
          <path d="M0,420 C300,420 260,300 600,300 L600,420 C260,420 300,540 0,540 Z" fill="#9dbdf5" />
          <path d="M0,540 C300,540 260,500 600,500 L600,570 C260,570 300,610 0,610 Z" fill="#ffc24b" />
          <path d="M0,610 C300,610 260,660 600,660 L600,700 C260,700 300,650 0,650 Z" fill="#ee6f57" />
          <path d="M0,650 C300,650 260,780 600,780 L600,860 C260,860 300,730 0,730 Z" fill="#8fd3bd" />
        </svg>
      </div>
    </div>
  );
}
