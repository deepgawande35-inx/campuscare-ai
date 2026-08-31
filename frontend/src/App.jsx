import { useState, useEffect } from 'react';
import { Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import ReportIssue from './pages/ReportIssue';
import MyComplaints from './pages/MyComplaints';
import AIAssistant from './pages/AIAssistant';
import Settings from './pages/Settings';
import Login from './pages/Login';
import { getCurrentUserApi, getComplaintsApi, logoutApi } from './services/api';
import './App.css';

const initialSettings = {
  name: 'Student',
  email: 'student@campus.edu',
  phone: '',
  department: 'Computer Science',
  studentId: 'STU2026001',
  year: '2nd Year',
  emailNotif: true,
  pushNotif: true,
  smsNotif: false,
};

function App() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return Boolean(localStorage.getItem('campuscare_token') || localStorage.getItem('campuscare_auth') === 'true');
  });
  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [settings, setSettings] = useState(initialSettings);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load user profile & complaints list from Backend API
  useEffect(() => {
    async function loadInitialData() {
      setLoading(true);
      try {
        if (isAuthenticated) {
          const userData = await getCurrentUserApi();
          if (userData) {
            setUser(userData);
            setSettings((prev) => ({ ...prev, ...userData }));
          }

          const complaintsData = await getComplaintsApi();
          setComplaints(complaintsData);
        }
      } catch (err) {
        console.error('Failed to load data from backend:', err);
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();

    // 5-second auto-sync interval for live demo multi-screen presentation
    const syncInterval = setInterval(async () => {
      if (isAuthenticated) {
        try {
          const complaintsData = await getComplaintsApi();
          setComplaints(complaintsData);
        } catch (err) {
          // Silent background sync fail handling
        }
      }
    }, 5000);

    return () => clearInterval(syncInterval);
  }, [isAuthenticated]);

  const handleLogin = async (userData) => {
    setIsAuthenticated(true);
    if (userData) {
      setUser(userData);
      setSettings((prev) => ({ ...prev, ...userData }));
    }
    try {
      const complaintsData = await getComplaintsApi();
      setComplaints(complaintsData);
    } catch (err) {
      console.warn('Could not fetch complaints after login:', err);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logoutApi();
      setIsAuthenticated(false);
      setUser(null);
      setComplaints([]);
      navigate('/login', { replace: true });
    }
  };

  const handleNewComplaint = (newComplaint) => {
    setComplaints((prev) => {
      if (prev.some((c) => c.id === newComplaint.id || c._id === newComplaint._id)) {
        return prev;
      }
      return [newComplaint, ...prev];
    });
  };

  const handleUpdateComplaint = (updatedComplaint) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === updatedComplaint.id || c._id === updatedComplaint._id ? updatedComplaint : c
      )
    );
  };

  const handleSaveSettings = (newSettings) => {
    setSettings(newSettings);
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const isAdmin = user?.role === 'admin' || user?.role === 'professor';

  // Unauthenticated user -> Login Screen
  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="app">
      {/* Mobile hamburger */}
      <button
        className="hamburger"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? '✕' : '☰'}
      </button>

      {/* Overlay for mobile */}
      {mobileMenuOpen && (
        <div className="sidebar-overlay" onClick={closeMobileMenu} />
      )}

      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="logo">
          <div className="logo-icon">{isAdmin ? 'A' : 'C'}</div>
          <div>
            <h2>CampusCare</h2>
            <span>{isAdmin ? 'Admin & Faculty Portal' : 'AI Campus Support'}</span>
          </div>
        </div>

        <nav>
          <NavLink to="/" end onClick={closeMobileMenu}>
            {isAdmin ? '📊 Admin Dashboard' : '🏠 Dashboard'}
          </NavLink>

          {!isAdmin && (
            <NavLink to="/report" onClick={closeMobileMenu}>
              📢 Report Issue
            </NavLink>
          )}

          <NavLink to="/complaints" onClick={closeMobileMenu}>
            📋 {isAdmin ? 'All Complaints' : 'My Complaints'}
          </NavLink>

          <NavLink to="/ai" onClick={closeMobileMenu}>
            🤖 AI Assistant
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <NavLink to="/settings" onClick={closeMobileMenu}>
            ⚙️ Settings
          </NavLink>
          <a
            onClick={() => {
              closeMobileMenu();
              handleLogout();
            }}
          >
            🚪 Logout
          </a>
        </div>
      </aside>

      <main className="main">
        {loading ? (
          <div style={{ display: 'grid', placeItems: 'center', minHeight: '60vh', color: '#6366f1', fontSize: '18px', fontWeight: '600' }}>
            ⏳ Connecting to CampusCare Backend...
          </div>
        ) : (
          <Routes>
            <Route
              path="/"
              element={
                isAdmin ? (
                  <AdminDashboard
                    complaints={complaints}
                    onUpdateComplaint={handleUpdateComplaint}
                    user={user}
                  />
                ) : (
                  <Dashboard complaints={complaints} />
                )
              }
            />
            {!isAdmin && (
              <Route
                path="/report"
                element={<ReportIssue onSubmit={handleNewComplaint} />}
              />
            )}
            <Route
              path="/complaints"
              element={
                isAdmin ? (
                  <AdminDashboard
                    complaints={complaints}
                    onUpdateComplaint={handleUpdateComplaint}
                    user={user}
                  />
                ) : (
                  <MyComplaints complaints={complaints} />
                )
              }
            />
            <Route path="/ai" element={<AIAssistant />} />
            <Route
              path="/settings"
              element={
                <Settings settings={settings} onSave={handleSaveSettings} user={user} />
              }
            />
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </main>
    </div>
  );
}

export default App;