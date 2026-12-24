
import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../services/api';
import { money, Modal, Field, Notice, Empty, useNotice } from '../components/UI';

export default function Goals() {
  const [rows, S] = useState([]);
  const [open, O] = useState(false);
  const [f, F] = useState({
    name: '',
    target_amount: '',
    current_amount: '0',
    target_date: ''
  });

  const n = useNotice();

  async function load() {
    S((await api.get('/goals')).data);
  }

  useEffect(() => {
    load().catch(() => n.setError('Could not load goals'));
  }, []);

  async function save(e) {
    e.preventDefault();
    try {
      await api.post('/goals', f);
      O(false);
      n.setSuccess('Savings goal created');
      load();
    } catch (e) {
      n.setError(e.response?.data?.message || 'Save failed');
    }
  }

  async function contribute(g) {
    const v = prompt(
      `Enter the new total saved for ${g.name} (₹):`,
      g.current_amount
    );

    if (v === null) return;

    try {
      await api.put('/goals/' + g.id, {
        current_amount: Number(v)
      });
      load();
    } catch (e) {
      n.setError(e.response?.data?.message || 'Update failed');
    }
  }

  async function del(id) {
    if (confirm('Delete this savings goal?')) {
      await api.delete('/goals/' + id);
      load();
    }
  }

  return (
    <>
      <div className="page-intro">
        <div>
          <h2>Make future plans tangible.</h2>
          <p className="muted">
            Track progress towards the things you are saving for.
          </p>
        </div>

        <button className="primary" onClick={() => O(true)}>
          <Plus size={17} /> New goal
        </button>
      </div>

      <Notice error={n.error} success={n.success} />

      <div className="goal-grid">
        {rows.map(g => {
          const p = Math.min(
            100,
            Number(g.current_amount) / Number(g.target_amount) * 100
          );

          return (
            <div className="panel goal-card" key={g.id}>

              <div className="goal-head">
                <h3>{g.name}</h3>
              </div>

              <strong>{money(g.current_amount)}</strong>

              <small>of {money(g.target_amount)} target</small>

              <div className="progress">
                <i style={{ width: p + '%' }} />
              </div>

              <div className="budget-foot">
                <span>{Math.round(p)}% complete</span>

                <button
                  className="primary goal-update-button"
                  onClick={() => contribute(g)}
                >
                  Update savings
                </button>
              </div>

              {g.target_date && (
                <small className="muted goal-date">
                  Target date: {g.target_date}
                </small>
              )}

              <div className="goal-delete-row">
                <button
                  className="goal-delete-button"
                  onClick={() => del(g.id)}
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
            <Empty text="No savings goals yet" />
          </div>
        )}
      </div>

      {open && (
        <Modal
          title="Create savings goal"
          onClose={() => O(false)}
        >
          <form className="form-grid" onSubmit={save}>

            <Field label="Goal name">
              <input
                required
                value={f.name}
                onChange={e => F({ ...f, name: e.target.value })}
              />
            </Field>

            <Field label="Target amount (₹)">
              <input
                type="number"
                min="1"
                required
                value={f.target_amount}
                onChange={e => F({ ...f, target_amount: e.target.value })}
              />
            </Field>

            <Field label="Already saved (₹)">
              <input
                type="number"
                min="0"
                value={f.current_amount}
                onChange={e => F({ ...f, current_amount: e.target.value })}
              />
            </Field>

            <Field label="Target date">
              <input
                type="date"
                value={f.target_date}
                onChange={e => F({ ...f, target_date: e.target.value })}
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
                Create goal
              </button>
            </div>

          </form>
        </Modal>
      )}
    </>
  );
}
