
import { useEffect, useState } from 'react';

import { useAuth } from '../context/AuthContext';
import api, { API_ORIGIN } from '../services/api';

import {
  Field,
  Notice,
  useNotice
} from '../components/UI';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const notice = useNotice();

  const profileImage = preview
    ? preview
    : user?.profile_picture
      ? `${API_ORIGIN}${user.profile_picture}`
      : null;

  const initial = user?.name?.[0]?.toUpperCase() || 'U';

  useEffect(() => {
    return () => {
      if (preview?.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      notice.setError(
        'Only JPG, PNG and WebP images are allowed.'
      );
      event.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      notice.setError(
        'Profile picture must be smaller than 2 MB.'
      );
      event.target.value = '';
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));

    notice.setError('');
    notice.setSuccess('');
  }

  async function uploadPicture() {
    if (!selectedFile) {
      notice.setError(
        'Please select a profile picture first.'
      );
      return;
    }

    const formData = new FormData();
    formData.append('profilePicture', selectedFile);

    try {
      setUploading(true);

      const { data } = await api.post(
        '/auth/profile-picture',
        formData
      );

      updateUser(data.user);

      setSelectedFile(null);
      setPreview(null);

      notice.setSuccess(
        'Profile picture uploaded successfully.'
      );
    } catch (error) {
      notice.setError(
        error.response?.data?.message ||
        'Profile picture upload failed.'
      );
    } finally {
      setUploading(false);
    }
  }

  async function removePicture() {
    if (!user?.profile_picture) return;

    try {
      setRemoving(true);

      const { data } = await api.delete(
        '/auth/profile-picture'
      );

      updateUser(data.user);

      setSelectedFile(null);
      setPreview(null);

      notice.setSuccess(
        'Profile picture removed successfully.'
      );
    } catch (error) {
      notice.setError(
        error.response?.data?.message ||
        'Could not remove profile picture.'
      );
    } finally {
      setRemoving(false);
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
            Manage your personal information and profile picture.
          </p>
        </div>
      </div>

      <section className="panel profile-panel">

        <Notice
          error={notice.error}
          success={notice.success}
        />

        {/* Profile picture section */}

        <div
          className="profile-picture-section"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            marginBottom: '28px',
            flexWrap: 'wrap'
          }}
        >

          <div
            className="profile-avatar"
            style={{
              width: '110px',
              height: '110px',
              minWidth: '110px',
              borderRadius: '50%',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '36px',
              fontWeight: '600',
              background: '#19263A'
            }}
          >
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  borderRadius: '50%'
                }}
              />
            ) : (
              initial
            )}
          </div>

          <div className="profile-picture-details">

            <h3 style={{ marginTop: 0 }}>
              Profile picture
            </h3>

            <p className="muted">
              Upload a JPG, PNG or WebP image.
              Maximum size: 2 MB.
            </p>

            <div className="profile-actions">

              <label className="profile-action-button choose-button">
                Choose photo

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  hidden
                />
              </label>

              <button
                className="profile-action-button upload-button"
                type="button"
                onClick={uploadPicture}
                disabled={!selectedFile || uploading}
              >
                {uploading ? 'Uploading...' : 'Upload photo'}
              </button>

              {user?.profile_picture && (
                <button
                  className="profile-action-button remove-button"
                  type="button"
                  onClick={removePicture}
                  disabled={removing}
                >
                  {removing ? 'Removing...' : 'Remove photo'}
                </button>
              )}

            </div>

          </div>

        </div>

        {/* Personal information section */}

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
