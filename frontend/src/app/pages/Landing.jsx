import { Link } from "react-router-dom";
import { HiArrowDownRight, HiArrowUpRight } from "react-icons/hi2";
import Brand from "../components/Brand";
import FlowChart from "../components/FlowChart";

const EXAMPLE_MONTH = [
  { name: "Rent", value: 2400 },
  { name: "Food and dining", value: 1150 },
  { name: "Transport", value: 620 },
  { name: "Shopping", value: 480 },
];

export default function Landing() {
  return (
    <div className="landing">
      <header className="siteHeader">
        <Brand />
        <nav className="siteNav" aria-label="Site">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link to="/login">Log in</Link>
          <Link to="/signup" className="primaryBtn">Create account</Link>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="heroCopy">
            <h1>See where your money goes.</h1>
            <p>
              FinanceFlow splits your month into rent, food, savings and everything
              else, so you know what is left before you spend it.
            </p>
            <div className="heroActions">
              <Link to="/signup" className="primaryBtn">Create account</Link>
              <Link to="/login" className="secondaryBtn">Log in</Link>
            </div>
          </div>

          <figure className="heroFlow">
            <figcaption>
              <strong>SAR 6,500</strong> in an example month
            </figcaption>
            <FlowChart
              total={6500}
              sourceLabel="Monthly income"
              items={EXAMPLE_MONTH}
              restLabel="Savings"
              height={400}
            />
          </figure>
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
              <div className="categoryBar"><div className="categoryBarFill" style={{ width: "82%" }} /></div>
              <div className="categoryTopRow">
                <span className="categoryName">Transport</span>
                <span className="categoryAmounts">SAR 620 of SAR 900</span>
              </div>
              <div className="categoryBar"><div className="categoryBarFill" style={{ width: "69%" }} /></div>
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
              <div className="categoryBar goalBar"><div className="categoryBarFill" style={{ width: "68%" }} /></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="siteFooter" id="about">
        <div>
          <h2>About FinanceFlow</h2>
          <p>A university team project built with React, Node.js and MongoDB.</p>
        </div>
        <a href="https://github.com/ShahadAlmatrudi/finance-flow">View the code on GitHub</a>
      </footer>
    </div>
  );
}
