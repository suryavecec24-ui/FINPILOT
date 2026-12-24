import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api, { API_ORIGIN } from '../services/api';
import {
  Camera,
  Trash2,
  Upload,
  UserCircle
} from 'lucide-react';

import {
  Field,
  Notice,
  useNotice
} from '../components/UI';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const fileInput = useRef(null);
  const notice = useNotice();

  const pictureUrl = user?.profile_picture
    ? `${API_ORIGIN}${user.profile_picture}`
    : null;

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function choosePicture(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      notice.setError('Choose a JPG, PNG or WebP image.');
      event.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      notice.setError('Image size must be below 2 MB.');
      event.target.value = '';
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    notice.setError('');
    notice.setSuccess('');
  }

  async function uploadPicture() {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('profilePicture', selectedFile);

    try {
      setLoading(true);

      const { data } = await api.post(
        '/auth/profile-picture',
        formData
      );

      updateUser(data.user);

      setSelectedFile(null);
      setPreview(null);

      if (fileInput.current) {
        fileInput.current.value = '';
      }

      notice.setSuccess('Profile picture updated successfully.');
    } catch (error) {
      notice.setError(
        error.response?.data?.message || 'Picture upload failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function removePicture() {
    if (!window.confirm('Remove your profile picture?')) return;

    try {
      setLoading(true);

      await api.delete('/auth/profile-picture');

      updateUser({
        ...user,
        profile_picture: null
      });

      setSelectedFile(null);
      setPreview(null);

      if (fileInput.current) {
        fileInput.current.value = '';
      }

      notice.setSuccess('Profile picture removed.');
    } catch (error) {
      notice.setError(
        error.response?.data?.message || 'Could not remove picture.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function saveProfile(event) {
    event.preventDefault();

    try {
      setLoading(true);

      const { data } = await api.put('/auth/profile', {
        name
      });

      updateUser(data.user);

      notice.setSuccess('Profile details updated successfully.');
    } catch (error) {
      notice.setError(
        error.response?.data?.message || 'Profile update failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  const initial = user?.name?.charAt(0)?.toUpperCase() || 'U';

  return (
    <>
      <div className="page-intro">
        <div>
          <h2>Your account details.</h2>
          <p className="muted">
            Manage your personal information and profile picture.
          </p>
        </div>
      </div>

      <section className="panel profile-panel">

        <Notice
          error={notice.error}
          success={notice.success}
        />

        <div className="profile-picture-section">

          <div className="profile-picture-preview">

            {preview || pictureUrl ? (
              <img
                src={preview || pictureUrl}
                alt="Profile"
                className="profile-picture-large"
              />
            ) : (
              <div className="profile-picture-placeholder">
                <span>{initial}</span>
              </div>
            )}

            <button
              type="button"
              className="profile-camera-button"
              onClick={() => fileInput.current?.click()}
              disabled={loading}
              title="Choose profile picture"
            >
              <Camera size={18} />
            </button>

          </div>

          <div className="profile-picture-info">
            <h3>Profile picture</h3>

            <p className="muted">
              Upload a picture to personalize your FinPilot account.
            </p>

            <small>JPG, PNG or WebP · Maximum 2 MB</small>

            <div className="profile-picture-actions">

              <button
                type="button"
                className="secondary"
                onClick={() => fileInput.current?.click()}
                disabled={loading}
              >
                <Upload size={16} />
                Choose image
              </button>

              {selectedFile && (
                <button
                  type="button"
                  className="primary"
                  onClick={uploadPicture}
                  disabled={loading}
                >
                  {loading ? 'Uploading...' : 'Save picture'}
                </button>
              )}

              {user?.profile_picture && !selectedFile && (
                <button
                  type="button"
                  className="danger"
                  onClick={removePicture}
                  disabled={loading}
                >
                  <Trash2 size={16} />
                  Remove
                </button>
              )}

            </div>

            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={choosePicture}
            />

          </div>
        </div>

        <div className="profile-section-divider"></div>

        <form onSubmit={saveProfile}>

          <Field label="Full name">
            <input
              value={name}
              onChange={event => setName(event.target.value)}
              required
              maxLength="100"
            />
          </Field>

          <Field label="Email address">
            <input
              value={user?.email || ''}
              disabled
            />
          </Field>

          <button
            className="primary"
            type="submit"
            disabled={loading}
          >
            Save changes
          </button>

        </form>

      </section>
    </>
  );
}
