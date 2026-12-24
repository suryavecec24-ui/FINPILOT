
import { useEffect, useState } from 'react';

import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Wallet,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  RefreshCw
} from 'lucide-react';

import api from '../services/api';
import { money, Empty } from '../components/UI';

const chartColors = [
  '#35d9f5',
  '#9a72ff',
  '#36d99a',
  '#ff647c',
  '#527dff',
  '#f5b84b',
  '#ed80d4',
  '#42c9ae'
];

export default function Analytics() {
  const [d, S] = useState(null);
  const [err, E] = useState('');

  useEffect(() => {
    api.get('/analytics')
      .then(r => S(r.data))
      .catch(e => E(
        e.response?.data?.message || 'Could not load analytics'
      ));
  }, []);

  if (err) {
    return <div className="notice error">{err}</div>;
  }

  if (!d) {
    return (
      <div className="analytics-loading">
        <RefreshCw size={26} className="spin-icon" />
        <p>Analyzing your financial activity...</p>
      </div>
    );
  }

  const categories = d.categories || [];
  const monthly = d.monthly || [];

  const categoryTotal = categories.reduce(
    (sum, x) => sum + Number(x.amount || 0), 0
  );

  const totalIncome = monthly.reduce(
    (sum, x) => sum + Number(x.income || 0), 0
  );

  const totalExpense = monthly.reduce(
    (sum, x) => sum + Number(x.expense || 0), 0
  );

  const netCashflow = totalIncome - totalExpense;

  const maxCategory = Math.max(
    1,
    ...categories.map(x => Number(x.amount || 0))
  );

  const maxMonthly = Math.max(
    1,
    ...monthly.flatMap(x => [
      Number(x.income || 0),
      Number(x.expense || 0)
    ])
  );

  const maxDonut = Math.max(categoryTotal, 1);

  const donutSegments = categories.reduce((acc, item, index) => {
    const amount = Number(item.amount || 0);
    const previous = acc.length
      ? acc[acc.length - 1].end
      : 0;

    const percentage = amount / maxDonut * 100;

    acc.push({
      category: item.category,
      amount,
      color: chartColors[index % chartColors.length],
      start: previous,
      end: previous + percentage
    });

    return acc;
  }, []);

  const donutBackground = categories.length
    ? `conic-gradient(${donutSegments.map(
        x => `${x.color} ${x.start}% ${x.end}%`
      ).join(', ')})`
    : '#263653';

  return (
    <div className="analytics-page">

      {/* HEADER */}

      <section className="analytics-hero">

        <div>
          <div className="eyebrow">
            <Activity size={14} />
            FINANCIAL INTELLIGENCE CENTER
          </div>

          <h2>
            Your money.
            <span className="text-gradient"> Your insights.</span>
          </h2>

          <p>
            Explore your spending habits, track cashflow
            and understand your financial performance.
          </p>
        </div>

        <div className="analytics-hero-icon">
          <BarChart3 size={48} />
        </div>

      </section>

      {/* SUMMARY CARDS */}

      <section className="analytics-summary">

        <div className="analytics-summary-card">
          <div className="analytics-summary-icon cyan-summary">
            <Wallet size={21} />
          </div>

          <small>TOTAL EXPENSES</small>
          <h3>{money(categoryTotal)}</h3>
          <span>Current month categories</span>
        </div>

        <div className="analytics-summary-card">
          <div className="analytics-summary-icon green-summary">
            <TrendingUp size={21} />
          </div>

          <small>12-MONTH INCOME</small>
          <h3>{money(totalIncome)}</h3>
          <span>Based on monthly records</span>
        </div>

        <div className="analytics-summary-card">
          <div className="analytics-summary-icon red-summary">
            <TrendingDown size={21} />
          </div>

          <small>12-MONTH EXPENSES</small>
          <h3>{money(totalExpense)}</h3>
          <span>Based on monthly records</span>
        </div>

        <div className="analytics-summary-card">
          <div className="analytics-summary-icon violet-summary">
            <Activity size={21} />
          </div>

          <small>NET CASHFLOW</small>
          <h3 className={netCashflow >= 0 ? 'positive' : 'negative'}>
            {money(netCashflow)}
          </h3>
          <span>Income minus expenses</span>
        </div>

      </section>

      {/* CATEGORY ANALYSIS */}

      <section className="analytics-main-grid">

        <div className="analytics-panel">

          <div className="analytics-panel-heading">
            <div>
              <div className="eyebrow">SPENDING INTELLIGENCE</div>
              <h3>Expense breakdown</h3>
              <p>Current month spending by category</p>
            </div>

            <PieChart size={22} className="analytics-icon" />
          </div>

          {categories.length ? (

            <div className="category-visual">

              <div
                className="donut-chart"
                style={{ background: donutBackground }}
              >
                <div className="donut-inner">
                  <small>TOTAL SPENDING</small>
                  <strong>{money(categoryTotal)}</strong>
                  <span>{categories.length} categories</span>
                </div>
              </div>

              <div className="category-legend">

                {donutSegments.map(item => (

                  <div className="category-legend-item" key={item.category}>

                    <span
                      className="category-color"
                      style={{ background: item.color }}
                    ></span>

                    <div>
                      <strong>{item.category}</strong>
                      <small>
                        {((item.amount / maxDonut) * 100).toFixed(1)}%
                      </small>
                    </div>

                    <b>{money(item.amount)}</b>

                  </div>

                ))}

              </div>

            </div>

          ) : (
            <Empty text="No completed expenses this month" />
          )}

        </div>

        {/* TOP SPENDING CATEGORIES */}

        <div className="analytics-panel">

          <div className="analytics-panel-heading">
            <div>
              <div className="eyebrow">CATEGORY PERFORMANCE</div>
              <h3>Spending distribution</h3>
              <p>Compare your expense categories</p>
            </div>

            <BarChart3 size={22} className="analytics-icon" />
          </div>

          {categories.length ? (

            <div className="category-bars">

              {categories.map((item, index) => {

                const amount = Number(item.amount || 0);

                const percentage =
                  (amount / maxCategory) * 100;

                return (
                  <div className="category-bar-item" key={item.category}>

                    <div className="category-bar-heading">
                      <span>{item.category}</span>
                      <strong>{money(amount)}</strong>
                    </div>

                    <div className="category-track">

                      <div
                        className="category-fill"
                        style={{
                          width: `${percentage}%`,
                          background: chartColors[index % chartColors.length],
                          animationDelay: `${index * 100}ms`
                        }}
                      />

                    </div>

                  </div>
                );
              })}

            </div>

          ) : (
            <Empty text="No category data available" />
          )}

        </div>

      </section>

      {/* MONTHLY CASHFLOW */}

      <section className="analytics-panel monthly-panel">

        <div className="analytics-panel-heading">
          <div>
            <div className="eyebrow">CASHFLOW MONITOR</div>
            <h3>Monthly financial performance</h3>
            <p>Income versus expenses · Last 12 months</p>
          </div>

          <TrendingUp size={23} className="analytics-icon" />
        </div>

        {monthly.length ? (

          <div className="monthly-chart">

            {monthly.map((item, index) => {

              const income = Number(item.income || 0);
              const expense = Number(item.expense || 0);

              return (
                <div className="monthly-chart-row" key={item.month}>

                  <div className="monthly-chart-label">
                    {item.month}
                  </div>

                  <div className="monthly-chart-bars">

                    <div className="monthly-chart-line">
                      <div
                        className="monthly-income-bar"
                        style={{
                          width: `${Math.max(1, income / maxMonthly * 100)}%`,
                          animationDelay: `${index * 60}ms`
                        }}
                      />
                    </div>

                    <div className="monthly-chart-line">
                      <div
                        className="monthly-expense-bar"
                        style={{
                          width: `${Math.max(1, expense / maxMonthly * 100)}%`,
                          animationDelay: `${index * 60}ms`
                        }}
                      />
                    </div>

                  </div>

                  <div className="monthly-chart-values">
                    <span className="positive">
                      {money(income)}
                    </span>

                    <span className="negative">
                      {money(expense)}
                    </span>
                  </div>

                </div>
              );
            })}

            <div className="monthly-chart-legend">
              <span>
                <i className="legend-income"></i>
                Income
              </span>

              <span>
                <i className="legend-expense"></i>
                Expenses
              </span>
            </div>

          </div>

        ) : (
          <Empty text="Not enough monthly data yet" />
        )}

      </section>

      {/* FINANCIAL INSIGHT */}

      <section className="analytics-insight">

        <div className="analytics-insight-icon">
          <Activity size={25} />
        </div>

        <div>
          <h3>Your financial data tells a story.</h3>
          <p>
            Use the category breakdown and monthly cashflow
            to identify spending patterns and monitor your
            financial progress.
          </p>
        </div>

      </section>

      <div className="analytics-disclaimer">
        <ArrowUpRight size={15} />
        Analytics are calculated from completed transactions
        saved in your local MySQL database.
      </div>

    </div>
  );
}
