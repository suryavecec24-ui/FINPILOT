
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  ShieldCheck,
  Plus,
  AlertTriangle,
  ArrowRight,
  Activity,
  CreditCard,
  TrendingUp,
  CalendarDays,
  Sparkles,
  Target,
  RefreshCw
} from 'lucide-react';

import api from '../services/api';
import { money, Empty } from '../components/UI';

export default function Dashboard() {
  const [d, S] = useState(null);
  const [err, E] = useState('');

  async function load() {
    try {
      E('');
      S((await api.get('/dashboard')).data);
    } catch (e) {
      E(e.response?.data?.message || 'Could not load dashboard');
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (err) {
    return (
      <div className="notice error">
        {err}
        <button onClick={load}>Try again</button>
      </div>
    );
  }

  if (!d) {
    return (
      <div className="dashboard-loading">
        <RefreshCw size={25} className="spin-icon" />
        <p>Preparing your financial command center...</p>
      </div>
    );
  }

  const a = d.availability;
  const income = Number(d.totals.income || 0);
  const expense = Number(d.totals.expense || 0);
  const balance = Number(d.totals.balance || 0);
  const available = Number(a.availableToSpend || 0);

  const reserved =
    Number(a.reservedRecurring || 0) +
    Number(a.reservedPlanned || 0);

  const total = Math.max(Number(a.totalBalance || 0), 0);

  const incomePercent =
    income + expense > 0
      ? (income / (income + expense)) * 100
      : 50;

  const reservedPercent =
    total > 0
      ? Math.min((reserved / total) * 100, 100)
      : 0;

  const stats = [
    {
      label: 'TOTAL BALANCE',
      value: money(balance),
      icon: Wallet,
      color: 'cyan',
      note: 'Across active accounts'
    },
    {
      label: 'MONTHLY INCOME',
      value: money(income),
      icon: ArrowDownRight,
      color: 'green',
      note: 'Money received'
    },
    {
      label: 'MONTHLY EXPENSES',
      value: money(expense),
      icon: ArrowUpRight,
      color: 'red',
      note: 'Completed transactions'
    },
    {
      label: 'SAFE TO SPEND',
      value: money(available),
      icon: ShieldCheck,
      color: 'violet',
      note: 'After planned commitments'
    }
  ];

  return (
    <div className="dashboard-page">

      {/* WELCOME */}

      <section className="dash-welcome">

        <div>
          <div className="eyebrow">
            <Sparkles size={13} />
            YOUR PERSONAL FINANCE COMMAND CENTER
          </div>

          <h2>
            Take control of your
            <span className="text-gradient"> financial future.</span>
          </h2>

          <p>
            Monitor your money, understand your spending
            and make smarter financial decisions.
          </p>
        </div>

        <Link to="/transactions" className="dash-add-btn">
          <Plus size={18} />
          Add transaction
        </Link>

      </section>

      {/* FINANCIAL STATISTICS */}

      <section className="dash-stat-grid">

        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              className={`dash-stat-card ${item.color}`}
              key={item.label}
              style={{ animationDelay: `${index * 100}ms` }}
            >

              <div className="dash-stat-top">
                <span>{item.label}</span>

                <div className="dash-stat-icon">
                  <Icon size={21} />
                </div>
              </div>

              <h3>{item.value}</h3>

              <div className="dash-stat-bottom">
                <span className="stat-indicator"></span>
                {item.note}
              </div>

              <div className="dash-card-glow"></div>

            </div>
          );
        })}

      </section>

      {/* FINANCIAL HEALTH BANNER */}

      <section className="financial-hero">

        <div className="hero-content">

          <div className="hero-label">
            <ShieldCheck size={16} />
            SMART FINANCIAL MONITOR
          </div>

          <h2>
            {a.hasConflict
              ? 'Attention required'
              : 'Your finances are being monitored.'}
          </h2>

          <p>
            {a.hasConflict
              ? 'Some commitments or budget overruns may exceed your available resources. Review your financial insights.'
              : 'Your available-to-spend amount accounts for recurring payments, planned expenses and budget overruns.'}
          </p>

          <Link to="/insights" className="hero-link">
            Explore financial insights
            <ArrowRight size={17} />
          </Link>

        </div>

        <div className="hero-visual">

          <div className="hero-orbit orbit-one"></div>
          <div className="hero-orbit orbit-two"></div>

          <div className="hero-center">
            <ShieldCheck size={43} />
            <span>FINPILOT</span>
          </div>

          <div className="hero-reserved">
            <small>RESERVED FUNDS</small>
            <strong>{money(reserved)}</strong>
          </div>

        </div>

      </section>

      {/* DASHBOARD MAIN GRID */}

      <section className="dash-main-grid">

        {/* TRANSACTIONS */}

        <div className="dash-panel">

          <div className="dash-panel-heading">

            <div>
              <div className="eyebrow">ACTIVITY FEED</div>
              <h3>Recent transactions</h3>
              <p>Your latest financial activity</p>
            </div>

            <Link to="/transactions" className="dash-view-link">
              View all <ArrowRight size={15} />
            </Link>

          </div>

          <div className="dash-transactions">

            {d.recent.length ? (

              d.recent.map(t => {

                const isIncome = t.type === 'income';

                return (
                  <div className="dash-transaction" key={t.id}>

                    <div className={`dash-transaction-icon ${isIncome ? 'income' : 'expense'}`}>
                      {isIncome
                        ? <ArrowDownRight size={21} />
                        : <ArrowUpRight size={21} />}
                    </div>

                    <div className="dash-transaction-details">
                      <strong>{t.description || t.category}</strong>
                      <small>
                        {t.category} · {t.transaction_date}
                      </small>
                    </div>

                    <div className={`dash-transaction-amount ${isIncome ? 'positive' : 'negative'}`}>
                      {isIncome ? '+' : '−'}
                      {money(t.amount)}
                    </div>

                  </div>
                );
              })

            ) : (
              <Empty text="No transactions recorded" />
            )}

          </div>

        </div>

        {/* AVAILABILITY */}

        <div className="dash-panel availability-modern">

          <div className="dash-panel-heading">
            <div>
              <div className="eyebrow">FINANCIAL HEALTH</div>
              <h3>Available funds</h3>
              <p>Your spending capacity</p>
            </div>

            <Activity size={21} className="cyan-icon" />
          </div>

          <div className="available-display">

            <div className="available-circle">
              <div className="available-circle-inner">
                <ShieldCheck size={25} />
                <strong>{money(available)}</strong>
                <small>AVAILABLE</small>
              </div>
            </div>

          </div>

          <div className="availability-progress">
            <div>
              <span>Reserved funds</span>
              <strong>{reservedPercent.toFixed(1)}%</strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${reservedPercent}%` }}
              ></div>
            </div>
          </div>

          <Link to="/insights" className="dash-full-link">
            View availability analysis
            <ArrowRight size={16} />
          </Link>

        </div>

      </section>

      {/* MONEY BREAKDOWN */}

      <section className="dash-lower-grid">

        <div className="dash-panel">

          <div className="dash-panel-heading">
            <div>
              <div className="eyebrow">MONEY FLOW</div>
              <h3>Income vs expenses</h3>
              <p>Monthly cash flow comparison</p>
            </div>

            <TrendingUp size={21} className="cyan-icon" />
          </div>

          <div className="flow-comparison">

            <div className="flow-numbers">
              <div>
                <span className="flow-dot green-dot"></span>
                <small>Income</small>
                <strong>{money(income)}</strong>
              </div>

              <div>
                <span className="flow-dot red-dot"></span>
                <small>Expenses</small>
                <strong>{money(expense)}</strong>
              </div>
            </div>

            <div className="flow-bar">
              <div
                className="flow-income"
                style={{ width: `${incomePercent}%` }}
              ></div>

              <div
                className="flow-expense"
                style={{ width: `${100 - incomePercent}%` }}
              ></div>
            </div>

            <div className="flow-footer">
              <span>Income share: {incomePercent.toFixed(1)}%</span>
              <span>Expense share: {(100 - incomePercent).toFixed(1)}%</span>
            </div>

          </div>

        </div>

        <div className="dash-panel">

          <div className="dash-panel-heading">
            <div>
              <div className="eyebrow">FUND COMMITMENTS</div>
              <h3>Reserved breakdown</h3>
              <p>Money allocated for upcoming needs</p>
            </div>

            <CalendarDays size={21} className="cyan-icon" />
          </div>

          <div className="reserved-list">

            <div className="reserved-item">
              <span className="reserved-icon purple-bg">
                <RefreshCw size={17} />
              </span>

              <div>
                <strong>Recurring payments</strong>
                <small>Regular commitments</small>
              </div>

              <b>{money(a.reservedRecurring)}</b>
            </div>

            <div className="reserved-item">
              <span className="reserved-icon blue-bg">
                <CreditCard size={17} />
              </span>

              <div>
                <strong>Planned expenses</strong>
                <small>Future spending</small>
              </div>

              <b>{money(a.reservedPlanned)}</b>
            </div>

            <div className="reserved-item">
              <span className="reserved-icon red-bg">
                <AlertTriangle size={17} />
              </span>

              <div>
                <strong>Budget overrun</strong>
                <small>Exceeded budget amount</small>
              </div>

              <b>{money(a.budgetOverrun)}</b>
            </div>

          </div>

        </div>

      </section>

      {/* QUICK NAVIGATION */}

      <section className="dash-quick-section">

        <div className="dash-panel-heading">
          <div>
            <div className="eyebrow">EXPLORE FINPILOT</div>
            <h3>Financial tools</h3>
            <p>Everything you need to manage your money</p>
          </div>
        </div>

        <div className="dash-quick-grid">

          <Link to="/budgets" className="dash-quick-card">
            <Target size={23} />
            <strong>Budgets</strong>
            <small>Control spending</small>
            <ArrowRight size={16} />
          </Link>

          <Link to="/goals" className="dash-quick-card">
            <Wallet size={23} />
            <strong>Savings goals</strong>
            <small>Build your future</small>
            <ArrowRight size={16} />
          </Link>

          <Link to="/analytics" className="dash-quick-card">
            <BarChart3Icon />
            <strong>Analytics</strong>
            <small>Understand your money</small>
            <ArrowRight size={16} />
          </Link>

          <Link to="/insights" className="dash-quick-card">
            <LightbulbIcon />
            <strong>Smart insights</strong>
            <small>Discover opportunities</small>
            <ArrowRight size={16} />
          </Link>

        </div>

      </section>

      {/* DISCLAIMER */}

      <div className="dash-disclaimer">
        <AlertTriangle size={16} />
        <span>
          FinPilot provides personal budgeting insights, not regulated
          financial advice. Verify balances against your bank.
        </span>
      </div>

    </div>
  );
}

function BarChart3Icon() {
  return <Activity size={23} />;
}

function LightbulbIcon() {
  return <Sparkles size={23} />;
}
