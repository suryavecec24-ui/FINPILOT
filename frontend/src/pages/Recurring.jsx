
import { useEffect, useState } from 'react';
import { Plus, Repeat, Trash2 } from 'lucide-react';
import api from '../services/api';
import { money, Modal, Field, Notice, Empty, useNotice } from '../components/UI';

export default function Recurring() {
  const [rows, S] = useState([]);
  const [open, O] = useState(false);
  const [f, F] = useState({
    title: '',
    category: 'Bills',
    amount: '',
    frequency: 'monthly',
    next_due_date: new Date().toISOString().slice(0, 10)
  });

  const n = useNotice();

  async function load() {
    S((await api.get('/recurring')).data);
  }

  useEffect(() => {
    load().catch(() => n.setError('Could not load recurring payments'));
  }, []);

  async function save(e) {
    e.preventDefault();
    try {
      await api.post('/recurring', f);
      O(false);
      n.setSuccess('Recurring commitment added');
      load();
    } catch (e) {
      n.setError(e.response?.data?.message || 'Save failed');
    }
  }

  async function toggle(r) {
    await api.patch('/recurring/' + r.id, {
      is_active: !r.is_active
    });
    load();
  }

  async function del(id) {
    if (confirm('Delete this recurring payment?')) {
      await api.delete('/recurring/' + id);
      load();
    }
  }

  return (
    <>
      <div className="page-intro recurring-intro">
        <div>
          <h2>Plan for what comes around.</h2>
          <p className="muted">
            Track subscriptions, bills and regular commitments.
          </p>
        </div>

        <button className="primary" onClick={() => O(true)}>
          <Plus size={17} /> Add commitment
        </button>
      </div>

      <Notice error={n.error} success={n.success} />

      <section className="panel recurring-panel">
        {rows.length ? (
          <div className="recurring-list">
            {rows.map(r => (
              <div className="recurring-card" key={r.id}>

                <div className="recurring-details">
                  <div className="recurring-symbol">
                    <Repeat size={19} />
                  </div>

                  <div className="recurring-info">
                    <b>{r.title}</b>
                    <small>
                      {r.category} · {r.frequency} · Due {r.next_due_date}
                    </small>
                  </div>
                </div>

                <strong className="recurring-amount">
                  {money(r.amount)}
                </strong>

                <div className="recurring-actions">
                  <button
                    className="secondary recurring-action-btn"
                    onClick={() => toggle(r)}
                  >
                    {r.is_active ? 'Pause' : 'Resume'}
                  </button>

                  <button
                    className="recurring-delete-btn"
                    onClick={() => del(r.id)}
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>

              </div>
            ))}
          </div>
        ) : (
          <Empty text="No recurring payments" />
        )}
      </section>

      {open && (
        <Modal
          title="Add recurring commitment"
          onClose={() => O(false)}
        >
          <form className="form-grid" onSubmit={save}>

            <Field label="Name">
              <input
                required
                value={f.title}
                onChange={e => F({ ...f, title: e.target.value })}
              />
            </Field>

            <Field label="Category">
              <input
                required
                value={f.category}
                onChange={e => F({ ...f, category: e.target.value })}
              />
            </Field>

            <Field label="Amount (₹)">
              <input
                type="number"
                min="0.01"
                required
                value={f.amount}
                onChange={e => F({ ...f, amount: e.target.value })}
              />
            </Field>

            <Field label="Frequency">
              <select
                value={f.frequency}
                onChange={e => F({ ...f, frequency: e.target.value })}
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </Field>

            <Field label="Next due date">
              <input
                type="date"
                required
                value={f.next_due_date}
                onChange={e => F({ ...f, next_due_date: e.target.value })}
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
                Save commitment
              </button>
            </div>

          </form>
        </Modal>
      )}
    </>
  );
}
