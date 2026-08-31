import { useState, useEffect } from 'react';
import { updateProfileApi } from '../services/api';
import './Settings.css';

function Settings({ settings, onSave, user }) {
  const [form, setForm] = useState({ ...settings });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'admin' || user?.role === 'professor' || form.role === 'admin' || form.role === 'professor';

  useEffect(() => {
    setForm({
      ...settings,
      facultyId: settings.facultyId || settings.studentId || 'FAC-8042',
      displayRole: settings.role === 'professor' ? 'Faculty Advisor' : 'Administrator',
    });
  }, [settings]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setSaved(false);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        ...form,
        studentId: isAdmin ? (form.facultyId || form.studentId) : form.studentId,
      };

      const updatedUser = await updateProfileApi(payload);
      if (onSave) {
        onSave(updatedUser);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Save settings error:', err);
      setError(err.message || 'Failed to save settings to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>Settings</h1>
        <p>
          {isAdmin
            ? 'Manage your faculty profile and administrative preferences'
            : 'Manage your profile and notification preferences'}
        </p>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', color: '#dc2626', padding: '12px 16px', borderRadius: '10px', marginBottom: '20px', fontSize: '14px' }}>
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="settings-section">
          <h2>{isAdmin ? '🛡️ Faculty / Admin Profile' : '👤 Profile Information'}</h2>
          <div className="settings-card">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="settings-name">Full Name</label>
                <input
                  type="text"
                  id="settings-name"
                  name="name"
                  value={form.name || ''}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="settings-email">Email Address</label>
                <input
                  type="email"
                  id="settings-email"
                  name="email"
                  value={form.email || ''}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
            </div>

            {isAdmin ? (
              /* Admin / Faculty Specific Profile Fields */
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="settings-role">Role</label>
                    <input
                      type="text"
                      id="settings-role"
                      name="displayRole"
                      value={form.displayRole || 'Administrator'}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="settings-facultyId">Faculty ID</label>
                    <input
                      type="text"
                      id="settings-facultyId"
                      name="facultyId"
                      value={form.facultyId || 'FAC-8042'}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="settings-department">Department</label>
                    <input
                      type="text"
                      id="settings-department"
                      name="department"
                      value={form.department || 'Computer Science & Engineering'}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="settings-phone">Phone Number</label>
                    <input
                      type="tel"
                      id="settings-phone"
                      name="phone"
                      value={form.phone || ''}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                </div>
              </>
            ) : (
              /* Existing Student Profile Fields */
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="settings-phone">Phone Number</label>
                    <input
                      type="tel"
                      id="settings-phone"
                      name="phone"
                      value={form.phone || ''}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="settings-department">Department</label>
                    <input
                      type="text"
                      id="settings-department"
                      name="department"
                      value={form.department || ''}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="settings-studentId">Student ID</label>
                    <input
                      type="text"
                      id="settings-studentId"
                      name="studentId"
                      value={form.studentId || ''}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="settings-year">Year of Study</label>
                    <select
                      id="settings-year"
                      name="year"
                      value={form.year || '2nd Year'}
                      onChange={handleChange}
                      disabled={loading}
                    >
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year">4th Year</option>
                      <option value="PG">Post Graduate</option>
                    </select>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="settings-section">
          <h2>🔔 Notification Preferences</h2>
          <div className="settings-card">
            <div className="toggle-row">
              <div>
                <strong>Email Notifications</strong>
                <p>Receive updates about complaint statuses via email</p>
              </div>
              <label className="toggle">
                <input
                  type="checkbox"
                  name="emailNotif"
                  checked={Boolean(form.emailNotif)}
                  onChange={handleChange}
                  disabled={loading}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
            <div className="toggle-row">
              <div>
                <strong>Push Notifications</strong>
                <p>Get real-time browser notifications</p>
              </div>
              <label className="toggle">
                <input
                  type="checkbox"
                  name="pushNotif"
                  checked={Boolean(form.pushNotif)}
                  onChange={handleChange}
                  disabled={loading}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
            <div className="toggle-row">
              <div>
                <strong>SMS Notifications</strong>
                <p>Receive SMS updates for urgent complaints</p>
              </div>
              <label className="toggle">
                <input
                  type="checkbox"
                  name="smsNotif"
                  checked={Boolean(form.smsNotif)}
                  onChange={handleChange}
                  disabled={loading}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        <div className="settings-actions">
          {saved && (
            <span className="save-success">✅ Settings saved to server!</span>
          )}
          <button type="submit" className="save-btn" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Settings;
