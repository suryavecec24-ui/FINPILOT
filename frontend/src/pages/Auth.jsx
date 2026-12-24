
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Wallet, Sparkles, ShieldCheck } from 'lucide-react';

export default function Auth({ mode = 'login' }) {
  const reg = mode === 'register';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      if (reg) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to connect to the server. Check that the backend is running.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fp-auth">
      <section className="fp-auth-left">
        <div className="fp-auth-brand">
          <span className="fp-auth-logo"><Sparkles /></span>
          <span>
            finpilot
            <small>PERSONAL FINANCE</small>
          </span>
        </div>

        <div className="fp-auth-content">
          <span className="fp-auth-tag">CLARITY FOR EVERY RUPEE</span>

          <h1>
            Take control of<br />
            your financial<br />
            <span>universe.</span>
          </h1>

          <p>
            Track your money. Master your spending.
            Build a stronger financial future.
          </p>

          <div className="fp-auth-preview">
            <small>AVAILABLE TO SPEND</small>
            <strong>₹ 24,850</strong>
            <span>After upcoming commitments</span>
          </div>
        </div>

        <div className="fp-auth-footer">
          <ShieldCheck size={16} />
          Your financial journey, protected.
        </div>
      </section>

      <section className="fp-auth-right">
        <form className="fp-auth-card" onSubmit={submit}>
          <div className="fp-auth-mobile-brand">
            <Wallet /> finpilot
          </div>

          <span className="fp-auth-tag">
            {reg ? 'JOIN FINPILOT' : 'WELCOME BACK'}
          </span>

          <h2>
            {reg ? 'Create your account' : 'Sign in to FinPilot'}
          </h2>

          <p className="fp-auth-description">
            {reg
              ? 'Start building a smarter financial future.'
              : 'Your financial overview is just one step away.'}
          </p>

          {error && <div className="fp-auth-error">{error}</div>}

          {reg && (
            <label className="fp-auth-field">
              Full name
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                required
                maxLength="100"
                placeholder="Enter your name"
              />
            </label>
          )}

          <label className="fp-auth-field">
            Email address
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
            />
          </label>

          <label className="fp-auth-field">
            Password
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength="8"
              placeholder="At least 8 characters"
            />
          </label>

          <button
            className="fp-auth-submit"
            disabled={busy}
          >
            {busy
              ? 'Please wait...'
              : reg
                ? 'Create account'
                : 'Sign in'}
            <span>→</span>
          </button>

          <p className="fp-auth-switch">
            {reg ? 'Already have an account?' : 'New to FinPilot?'}
            {' '}
            <Link to={reg ? '/login' : '/register'}>
              {reg ? 'Sign in' : 'Create an account'}
            </Link>
          </p>

          <small className="fp-auth-secure">
            <ShieldCheck size={13} />
            Your data is stored securely in your MySQL database.
          </small>
        </form>
      </section>
    </div>
  );
}
