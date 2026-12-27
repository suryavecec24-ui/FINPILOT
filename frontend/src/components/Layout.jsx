
import {
  NavLink,
  Outlet,
  useLocation
} from 'react-router-dom';

import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  ChartNoAxesCombined,
  Target,
  Repeat,
  Lightbulb,
  BarChart3,
  UserCircle,
  LogOut,
  Sparkles,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { API_ORIGIN } from '../services/api';

const links = [
  ['Overview', '/', LayoutDashboard],
  ['Transactions', '/transactions', ArrowLeftRight],
  ['Accounts', '/accounts', Wallet],
  ['Budgets', '/budgets', ChartNoAxesCombined],
  ['Savings goals', '/goals', Target],
  ['Recurring', '/recurring', Repeat],
  ['Insights', '/insights', Lightbulb],
  ['Analytics', '/analytics', BarChart3]
];

export default function Layout() {
  const { user, logout } = useAuth();
  const loc = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const title =
    links.find(x => x[1] === loc.pathname)?.[0] || 'Profile';

  const initial = user?.name?.[0]?.toUpperCase() || 'U';

  const profileImage = user?.profile_picture
    ? `${API_ORIGIN}${user.profile_picture}`
    : null;

  return (
    <div className="shell">

      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>

        <div className="brand">

          <div className="brand-icon">
            <Sparkles size={23} />
          </div>

          <div className="brand-text">
            <span>FINPILOT</span>
            <small>PERSONAL FINANCE</small>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMenuOpen(false)}
            type="button"
          >
            <X size={20} />
          </button>

        </div>

        <div className="workspace-label">
          <span className="live-dot"></span>
          WORKSPACE
        </div>

        <nav className="sidebar-nav">

          {links.map(([name, path, Icon]) => (
            <NavLink
              end={path === '/'}
              to={path}
              key={path}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                isActive ? 'nav-active' : ''
              }
            >
              <Icon size={19} strokeWidth={1.8} />

              <span>{name}</span>

              <ChevronRight
                className="nav-arrow"
                size={15}
              />
            </NavLink>
          ))}

        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-divider"></div>

          <NavLink
            to="/profile"
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              isActive ? 'nav-active' : ''
            }
          >
            <UserCircle size={19} />
            <span>My Profile</span>
          </NavLink>

          <button
            className="logout"
            onClick={logout}
            type="button"
          >
            <LogOut size={19} />
            <span>Sign out</span>
          </button>

          <div className="side-user">

            <div className="avatar">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                />
              ) : (
                initial
              )}
            </div>

            <div className="user-details">
              <b>{user?.name || 'User'}</b>
              <small>Personal account</small>
            </div>

            <span className="user-status"></span>

          </div>

        </div>

      </aside>

      <main className="main">

        <header className="topbar">

          <div className="topbar-left">

            <button
              className="mobile-menu"
              onClick={() => setMenuOpen(true)}
              type="button"
            >
              <Menu size={22} />
            </button>

            <div>
              <div className="eyebrow">
                FINANCIAL CONTROL CENTER
              </div>

              <h1>{title}</h1>
            </div>

          </div>

          <div className="top-right">

            <div className="workspace-status">
              <span className="live-dot"></span>
              <span>System Online</span>
            </div>

            <NavLink
              to="/profile"
              className="top-avatar"
            >
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                />
              ) : (
                initial
              )}
            </NavLink>

          </div>

        </header>

        <div className="content">
          <Outlet />
        </div>

        <footer className="footer">
          <span>FINPILOT © 2026</span>
          <span>SMARTER MONEY. BETTER FUTURE.</span>
        </footer>

      </main>

      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

    </div>
  );
}
