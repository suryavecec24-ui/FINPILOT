
import { useState } from 'react';

import { useAuth } from '../context/AuthContext';
import api from '../services/api';

import {
  Field,
  Notice,
  useNotice
} from '../components/UI';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);

  const notice = useNotice();

  async function saveProfile(event) {
    event.preventDefault();

    try {
      setLoading(true);

      const { data } = await api.put('/auth/profile', {
        name
      });

      updateUser(data.user);

      notice.setSuccess(
        'Profile details updated successfully.'
      );
    } catch (error) {
      notice.setError(
        error.response?.data?.message ||
        'Profile update failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="page-intro">
        <div>
          <h2>Your account details.</h2>
          <p className="muted">
            Manage your personal information.
          </p>
        </div>
      </div>

      <section className="panel profile-panel">

        <Notice
          error={notice.error}
          success={notice.success}
        />

        <form onSubmit={saveProfile}>

          <Field label="Full name">
            <input
              type="text"
              value={name}
              onChange={event => setName(event.target.value)}
              required
              maxLength="100"
            />
          </Field>

          <Field label="Email address">
            <input
              type="email"
              value={user?.email || ''}
              disabled
            />
          </Field>

          <button
            className="primary"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save changes'}
          </button>

        </form>

      </section>
    </>
  );
}
