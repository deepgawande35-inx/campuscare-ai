import { useNavigate } from 'react-router-dom';

const categoryIcons = {
  Electrical: '💡',
  Plumbing: '🚰',
  Cleanliness: '🗑️',
  Infrastructure: '🏗️',
  'IT/Network': '💻',
  Security: '🔒',
  Other: '📌',
};

function Dashboard({ complaints }) {
  const navigate = useNavigate();

  const totalReports = complaints.length;
  const pending = complaints.filter((c) => c.status === 'Pending').length;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;
  const highPriority = complaints.filter(
    (c) => c.priority === 'High' || c.priority === 'Urgent'
  ).length;

  const recentComplaints = [...complaints]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3);

  return (
    <>
      <header className="topbar">
        <div>
          <p className="welcome">Welcome back 👋</p>
          <h1>Campus Dashboard</h1>
        </div>
        <div className="profile">
          <div className="avatar">S</div>
          <div>
            <strong>Student</strong>
            <span>Student Account</span>
          </div>
        </div>
      </header>

      <section className="hero">
        <div>
          <span className="badge">🤖 AI-POWERED CAMPUS</span>
          <h2>
            Make your campus
            <br />
            better, together.
          </h2>
          <p>
            Report campus problems instantly and let AI route them to the right
            department.
          </p>
          <button className="primary-btn" onClick={() => navigate('/report')}>
            + Report an Issue
          </button>
        </div>
        <div className="hero-icon">🏫</div>
      </section>

      <section className="stats">
        <div className="stat-card">
          <span>📋</span>
          <div>
            <small>Total Reports</small>
            <h3>{String(totalReports).padStart(2, '0')}</h3>
          </div>
        </div>
        <div className="stat-card">
          <span>⏳</span>
          <div>
            <small>Pending</small>
            <h3>{String(pending).padStart(2, '0')}</h3>
          </div>
        </div>
        <div className="stat-card">
          <span>✅</span>
          <div>
            <small>Resolved</small>
            <h3>{String(resolved).padStart(2, '0')}</h3>
          </div>
        </div>
        <div className="stat-card">
          <span>⚡</span>
          <div>
            <small>High Priority</small>
            <h3>{String(highPriority).padStart(2, '0')}</h3>
          </div>
        </div>
      </section>

      <section className="content-grid">
        <div className="recent">
          <div className="section-heading">
            <h2>Recent Reports</h2>
            <button onClick={() => navigate('/complaints')}>View all →</button>
          </div>
          {recentComplaints.length === 0 && (
            <p style={{ color: '#8a93a5', padding: '20px 0' }}>
              No reports yet. Submit your first report!
            </p>
          )}
          {recentComplaints.map((complaint) => (
            <div className="report" key={complaint.id}>
              <div className="report-icon">
                {categoryIcons[complaint.category] || '📌'}
              </div>
              <div className="report-info">
                <h3>{complaint.title}</h3>
                <p>
                  {complaint.location} • {complaint.category}
                </p>
              </div>
              <span
                className={`status ${
                  complaint.status === 'Pending'
                    ? 'pending'
                    : complaint.status === 'In Progress'
                    ? 'progress'
                    : 'resolved'
                }`}
              >
                {complaint.status}
              </span>
            </div>
          ))}
        </div>

        <div className="assistant-card">
          <div className="ai-circle">🤖</div>
          <h2>Need help?</h2>
          <p>
            Ask CampusCare AI about campus services, reporting issues, or
            finding facilities.
          </p>
          <button className="secondary-btn" onClick={() => navigate('/ai')}>
            Ask AI Assistant →
          </button>
        </div>
      </section>
    </>
  );
}

export default Dashboard;
