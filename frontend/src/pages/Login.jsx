import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginApi } from '../services/api';
import './Login.css';

function Login({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email/ID and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await loginApi(email.trim(), password.trim(), selectedRole);
      await onLogin(data.user || { email: email.trim(), role: selectedRole });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoStudentLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await loginApi('student@campus.edu', '123456', 'student');
      await onLogin(data.user || { email: 'student@campus.edu', role: 'student' });
      navigate('/', { replace: true });
    } catch (err) {
      await onLogin({ email: 'student@campus.edu', name: 'Student', role: 'student' });
      navigate('/', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAdminLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await loginApi('admin@campus.edu', 'admin123', 'admin');
      await onLogin(data.user || { email: 'admin@campus.edu', role: 'admin' });
      navigate('/', { replace: true });
    } catch (err) {
      await onLogin({ email: 'admin@campus.edu', name: 'Dr. Sarah Jenkins (Admin)', role: 'admin' });
      navigate('/', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo-icon">C</div>
          <h2>CampusCare AI</h2>
          <p>AI-Powered Campus Support & Administration System</p>
        </div>

        {/* Role Selector Tabs */}
        <div className="login-role-selector" style={{ display: 'flex', gap: '8px', marginBottom: '20px', background: '#f1f5f9', padding: '4px', borderRadius: '12px' }}>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '9px',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              background: selectedRole === 'student' ? '#4f46e5' : 'transparent',
              color: selectedRole === 'student' ? 'white' : '#64748b',
              transition: 'all 0.2s ease',
            }}
            onClick={() => setSelectedRole('student')}
          >
            🎓 Student Portal
          </button>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '9px',
              fontWeight: '700',
              fontSize: '13px',
              cursor: 'pointer',
              background: selectedRole === 'admin' ? '#4f46e5' : 'transparent',
              color: selectedRole === 'admin' ? 'white' : '#64748b',
              transition: 'all 0.2s ease',
            }}
            onClick={() => setSelectedRole('admin')}
          >
            🛡️ Admin / Professor
          </button>
        </div>

        {error && <div className="login-error-badge">⚠️ {error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="login-email">
              {selectedRole === 'admin' ? 'Faculty / Admin Email' : 'Student Email / ID'}
            </label>
            <input
              type="text"
              id="login-email"
              placeholder={selectedRole === 'admin' ? 'admin@campus.edu' : 'student@campus.edu'}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              type="password"
              id="login-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              disabled={loading}
            />
          </div>

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? 'Authenticating...' : `Sign In as ${selectedRole === 'admin' ? 'Admin / Professor' : 'Student'} ➔`}
          </button>
        </form>

        <div className="login-divider">
          <span>QUICK DEMO ACCESSS</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            type="button"
            className="demo-login-btn"
            onClick={handleDemoStudentLogin}
            disabled={loading}
          >
            🎓 Quick Demo Sign In (Student)
          </button>

          <button
            type="button"
            className="demo-login-btn"
            style={{ borderColor: '#f59e0b', color: '#b45309', background: '#fffbeb' }}
            onClick={handleDemoAdminLogin}
            disabled={loading}
          >
            🛡️ Quick Demo Sign In (Admin / Professor)
          </button>
        </div>

        <div className="login-footer">
          <small>CampusCare AI Support & Governance System • Connected to Express API</small>
        </div>
      </div>
    </div>
  );
}

export default Login;
