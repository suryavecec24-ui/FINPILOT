
import { useEffect, useState } from 'react';
import { Plus, Wallet, Trash2 } from 'lucide-react';
import api from '../services/api';
import {
  money,
  Modal,
  Field,
  Notice,
  Empty,
  useNotice
} from '../components/UI';

export default function Accounts() {
  const [rows, S] = useState([]);
  const [open, O] = useState(false);
  const [f, F] = useState({
    name: '',
    account_type: 'bank',
    balance: '',
    currency: 'INR'
  });

  const n = useNotice();

  async function load() {
    try {
      S((await api.get('/accounts')).data);
    } catch (e) {
      n.setError('Could not load accounts');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e) {
    e.preventDefault();

    try {
      await api.post('/accounts', f);
      O(false);
      F({
        name: '',
        account_type: 'bank',
        balance: '',
        currency: 'INR'
      });
      n.setSuccess('Account created');
      load();
    } catch (e) {
      n.setError(e.response?.data?.message || 'Save failed');
    }
  }

  async function del(id) {
    if (confirm('Delete this account? Accounts with transactions cannot be deleted.')) {
      try {
        await api.delete('/accounts/' + id);
        load();
      } catch (e) {
        n.setError(e.response?.data?.message || 'Delete failed');
      }
    }
  }

  return (
    <>
      <div className="page-intro">
        <div>
          <h2>Your money, in one place.</h2>
          <p className="muted">
            Manage the accounts used to record your finances.
          </p>
        </div>

        <button className="primary" onClick={() => O(true)}>
          <Plus size={17} /> Add account
        </button>
      </div>

      <Notice error={n.error} success={n.success} />

      <div className="account-grid">
        {rows.map(a => (
          <div className="panel account-card" key={a.id}>

            <div className="account-top">
              <span className="account-icon">
                <Wallet />
              </span>
            </div>

            <h3>{a.name}</h3>

            <span className="muted">
              {a.account_type} · {a.currency}
            </span>

            <strong>{money(a.balance)}</strong>

            <small className="muted">
              {a.is_active ? 'Active account' : 'Inactive account'}
            </small>

            <div className="account-delete-row">
              <button
                className="account-delete-button"
                onClick={() => del(a.id)}
                title="Delete account"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>

          </div>
        ))}

        {!rows.length && (
          <div className="panel">
            <Empty text="No accounts yet" />
          </div>
        )}
      </div>

      {open && (
        <Modal title="Add account" onClose={() => O(false)}>
          <form className="form-grid" onSubmit={save}>

            <Field label="Account name">
              <input
                required
                value={f.name}
                onChange={e => F({ ...f, name: e.target.value })}
                placeholder="e.g. Primary bank"
              />
            </Field>

            <Field label="Account type">
              <select
                value={f.account_type}
                onChange={e => F({ ...f, account_type: e.target.value })}
              >
                <option value="bank">Bank</option>
                <option value="cash">Cash</option>
                <option value="wallet">Wallet</option>
                <option value="credit">Credit</option>
              </select>
            </Field>

            <Field label="Opening balance (₹)">
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={f.balance}
                onChange={e => F({ ...f, balance: e.target.value })}
              />
            </Field>

            <div className="form-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => O(false)}
              >
                Cancel
              </button>

              <button className="primary">
                Create account
              </button>
            </div>

          </form>
        </Modal>
      )}
    </>
  );
}
