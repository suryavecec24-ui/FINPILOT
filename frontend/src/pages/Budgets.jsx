
import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../services/api';
import { money, Modal, Field, Notice, Empty, useNotice } from '../components/UI';

export default function Budgets() {
  const [rows, S] = useState([]);
  const [open, O] = useState(false);
  const [f, F] = useState({
    category: 'Food',
    amount_limit: '',
    month_key: new Date().toISOString().slice(0, 7)
  });

  const n = useNotice();

  async function load() {
    try {
      S((await api.get('/budgets')).data);
    } catch (e) {
      n.setError('Could not load budgets');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e) {
    e.preventDefault();
    try {
      await api.post('/budgets', f);
      O(false);
      n.setSuccess('Budget saved');
      load();
    } catch (e) {
      n.setError(e.response?.data?.message || 'Save failed');
    }
  }

  async function del(id) {
    if (confirm('Delete this budget?')) {
      await api.delete('/budgets/' + id);
      load();
    }
  }

  return (
    <>
      <div className="page-intro">
        <div>
          <h2>Give every category a boundary.</h2>
          <p className="muted">Set monthly limits and monitor actual spending.</p>
        </div>
        <button className="primary" onClick={() => O(true)}>
          <Plus size={17} /> Create budget
        </button>
      </div>

      <Notice error={n.error} success={n.success} />

      <div className="budget-grid">
        {rows.map(b => {
          const pct = Math.min(
            100,
            Number(b.spent) / Number(b.amount_limit) * 100
          );
          const over = Number(b.spent) > Number(b.amount_limit);

          return (
            <div className="panel budget-card" key={b.id}>
              <div className="budget-title">
                <div>
                  <b>{b.category}</b>
                  <small>{b.month_key}</small>
                </div>
              </div>

              <div className="budget-amount">
                {money(b.spent)} <small>of {money(b.amount_limit)}</small>
              </div>

              <div className="progress">
                <i
                  className={over ? 'over' : ''}
                  style={{ width: pct + '%' }}
                />
              </div>

              <div className="budget-foot">
                <span>{Math.round(pct)}% used</span>
                <b className={over ? 'negative' : 'positive'}>
                  {over
                    ? money(b.spent - b.amount_limit) + ' over'
                    : money(b.amount_limit - b.spent) + ' left'}
                </b>
              </div>

              <div className="budget-delete-row">
                <button
                  className="budget-delete-button"
                  onClick={() => del(b.id)}
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </div>
          );
        })}

        {!rows.length && (
          <div className="panel">
            <Empty text="No budgets created" />
          </div>
        )}
      </div>

      {open && (
        <Modal title="Set a monthly budget" onClose={() => O(false)}>
          <form className="form-grid" onSubmit={save}>
            <Field label="Category">
              <input
                required
                value={f.category}
                onChange={e => F({ ...f, category: e.target.value })}
              />
            </Field>

            <Field label="Monthly limit (₹)">
              <input
                type="number"
                min="1"
                step="0.01"
                required
                value={f.amount_limit}
                onChange={e => F({ ...f, amount_limit: e.target.value })}
              />
            </Field>

            <Field label="Month">
              <input
                type="month"
                required
                value={f.month_key}
                onChange={e => F({ ...f, month_key: e.target.value })}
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
              <button className="primary">Save budget</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
