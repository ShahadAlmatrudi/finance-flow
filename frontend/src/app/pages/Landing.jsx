import { useRef } from "react";
import { Link } from "react-router-dom";
import { HiArrowDownRight, HiArrowUpRight } from "react-icons/hi2";
import Brand from "../components/Brand";
import CardScene from "../components/CardScene";
import CountUp from "../components/CountUp";
import MonthBar from "../components/MonthBar";
import ProgressBar from "../components/ProgressBar";

const INCOME = 6500;
const SPENDING = [
  { name: "Rent", value: 2400 },
  { name: "Food", value: 1150 },
  { name: "Transport", value: 620 },
  { name: "Shopping", value: 480 },
];
const SPENT = SPENDING.reduce((sum, { value }) => sum + value, 0);

export default function Landing() {
  const trackRef = useRef(null);

  return (
    <div className="landing">
      <header className="siteHeader">
        <Brand logoOnly />
        <nav className="siteNav" aria-label="Site">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link to="/login">Log in</Link>
          <Link to="/signup" className="primaryBtn smallBtn">Create account</Link>
        </nav>
      </header>

      <main>
        {/* The section is taller than the screen: the card turns while it scrolls by. */}
        <section className="heroTrack" ref={trackRef}>
          <div className="hero">
            <CardScene trackRef={trackRef} />
            <h1>See where your money goes.</h1>
            <MonthBar left={INCOME - SPENT} spending={SPENDING}>
              <Link to="/signup" className="primaryBtn">Track my month</Link>
            </MonthBar>
            <div className="heroNumbers">
              <p>Example month</p>
              <dl>
                <div><dt>Came in</dt><dd><CountUp value={INCOME} /></dd></div>
                <div><dt>Went out</dt><dd><CountUp value={SPENT} /></dd></div>
              </dl>
            </div>
          </div>
        </section>

        <section className="featuresSection" id="features">
          <h2>Three things to check each month</h2>

          <div className="featureRow">
            <div>
              <h3>What you can still spend</h3>
              <p>Set a limit for each category. The bar fills as you spend, so you see trouble early.</p>
            </div>
            <div className="featureDemo">
              <div className="categoryTopRow">
                <span className="categoryName">Food and dining</span>
                <span className="categoryAmounts">SAR 1,150 of SAR 1,400</span>
              </div>
              <ProgressBar percent={82} />
              <div className="categoryTopRow">
                <span className="categoryName">Transport</span>
                <span className="categoryAmounts">SAR 620 of SAR 900</span>
              </div>
              <ProgressBar percent={69} />
            </div>
          </div>

          <div className="featureRow">
            <div>
              <h3>What came in and went out</h3>
              <p>Every transaction updates the card or cash it belongs to. Search by name or category.</p>
            </div>
            <div className="featureDemo">
              <div className="demoTransaction">
                <span className="transactionTypeIcon incomeIcon"><HiArrowUpRight /></span>
                <span>Salary</span>
                <strong className="positiveAmount">+SAR 6,500</strong>
              </div>
              <div className="demoTransaction">
                <span className="transactionTypeIcon expenseIcon"><HiArrowDownRight /></span>
                <span>Groceries</span>
                <strong className="negativeAmount">-SAR 215</strong>
              </div>
            </div>
          </div>

          <div className="featureRow">
            <div>
              <h3>How close your goal is</h3>
              <p>Name a goal, choose a monthly amount and a date, and follow it to the end.</p>
            </div>
            <div className="featureDemo">
              <div className="categoryTopRow">
                <span className="categoryName">New laptop</span>
                <span className="categoryAmounts">SAR 3,400 of SAR 5,000</span>
              </div>
              <ProgressBar percent={68} />
            </div>
          </div>
        </section>
      </main>

      <footer className="siteFooter" id="about">
        <div>
          <h2>About FinanceFlow</h2>
          <p>A university team project built with React, Node.js and MongoDB.</p>
        </div>
      </footer>
    </div>
  );
}
