import { useState } from 'react';
import { updateComplaintStatusApi } from '../services/api';
import './AdminDashboard.css';

const categoryIcons = {
  Electrical: '💡',
  Plumbing: '🚰',
  Cleanliness: '🗑️',
  Infrastructure: '🏗️',
  'IT/Network': '💻',
  Security: '🔒',
  Other: '📌',
};

function AdminDashboard({ complaints, onUpdateComplaint, user }) {
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [statusInput, setStatusInput] = useState('');
  const [responseInput, setResponseInput] = useState('');
  const [updating, setUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  // Compute stats
  const total = complaints.length;
  const pending = complaints.filter((c) => c.status === 'Pending').length;
  const inProgress = complaints.filter((c) => c.status === 'In Progress').length;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;

  // Calculate category distribution for analytics widget
  const categoryDistribution = Object.entries(
    complaints.reduce((acc, c) => {
      acc[c.category] = (acc[c.category] || 0) + 1;
      return acc;
    }, {})
  );

  const filteredComplaints = complaints
    .filter((c) => filter === 'All' || c.status === filter)
    .filter(
      (c) =>
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.studentInfo?.name && c.studentInfo.name.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const openModal = (complaint) => {
    setSelectedComplaint(complaint);
    setStatusInput(complaint.status);
    setResponseInput(complaint.adminResponse || '');
    setUpdateSuccess(false);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    setUpdating(true);
    try {
      const updated = await updateComplaintStatusApi(selectedComplaint.id || selectedComplaint._id, {
        status: statusInput,
        adminResponse: responseInput.trim(),
      });

      onUpdateComplaint(updated);
      setSelectedComplaint(updated);
      setUpdateSuccess(true);
      setTimeout(() => setUpdateSuccess(false), 3000);
    } catch (err) {
      console.error('Update status error:', err);
      alert('Failed to update complaint status: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="admin-dashboard">
      <header className="topbar">
        <div>
          <p className="welcome">Admin & Faculty Portal 🛡️</p>
          <h1>Campus Admin Control Dashboard</h1>
        </div>

        <div className="profile">
          <div className="avatar admin-avatar">A</div>
          <div>
            <strong>{user?.name || 'Prof. Admin'}</strong>
            <span className="admin-role-badge">Faculty / Administrator</span>
          </div>
        </div>
      </header>

      {/* Admin Hero Banner */}
      <section className="admin-hero">
        <div>
          <span className="badge">🏛️ CAMPUS GOVERNANCE & AI MANAGEMENT</span>
          <h2>Review, Manage & Resolve<br />Campus Issues Real-Time</h2>
          <p>
            Monitor live student reports, update resolution status, dispatch staff, and send official department updates directly to students.
          </p>
        </div>
        <div className="admin-hero-icon">📊</div>
      </section>

      {/* Stats Section */}
      <section className="stats">
        <div className="stat-card">
          <span>📋</span>
          <div>
            <small>Total Complaints</small>
            <h3>{String(total).padStart(2, '0')}</h3>
          </div>
        </div>

        <div className="stat-card">
          <span>⏳</span>
          <div>
            <small>Pending Action</small>
            <h3>{String(pending).padStart(2, '0')}</h3>
          </div>
        </div>

        <div className="stat-card">
          <span>⚙️</span>
          <div>
            <small>In Progress</small>
            <h3>{String(inProgress).padStart(2, '0')}</h3>
          </div>
        </div>

        <div className="stat-card">
          <span>✅</span>
          <div>
            <small>Resolved Cases</small>
            <h3>{String(resolved).padStart(2, '0')}</h3>
          </div>
        </div>
      </section>

      {/* Analytics Breakdown Card */}
      {categoryDistribution.length > 0 && (
        <section className="category-analytics-card">
          <div className="analytics-header">
            <h3>📈 Departmental Issue Distribution</h3>
            <small>{total} total complaints active across departments</small>
          </div>
          <div className="category-bars">
            {categoryDistribution.map(([cat, count]) => {
              const percentage = Math.round((count / (total || 1)) * 100);
              return (
                <div key={cat} className="cat-bar-item">
                  <div className="cat-bar-label">
                    <span>{categoryIcons[cat] || '📌'} {cat}</span>
                    <strong>{count} ({percentage}%)</strong>
                  </div>
                  <div className="cat-bar-track">
                    <div
                      className="cat-bar-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="search-box">
          <span>🔍</span>
          <input
            type="text"
            placeholder="Search by ID, title, student name, location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-tabs">
          {['All', 'Pending', 'In Progress', 'Resolved'].map((s) => (
            <button
              key={s}
              className={filter === s ? 'active' : ''}
              onClick={() => setFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Complaints Table / List */}
      {filteredComplaints.length === 0 ? (
        <div className="empty-state">
          <span>📋</span>
          <h3>No complaints found</h3>
          <p>No student reports match your current filter or search criteria.</p>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Issue Title & Category</th>
                <th>Student Info</th>
                <th>Location</th>
                <th>Priority</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.map((item) => (
                <tr key={item.id || item._id}>
                  <td>
                    <span className="complaint-id">{item.id || item.complaintId}</span>
                  </td>
                  <td>
                    <div className="issue-title-col">
                      <strong>{item.title}</strong>
                      <small>
                        {categoryIcons[item.category] || '📌'} {item.category}
                      </small>
                    </div>
                  </td>
                  <td>
                    <div className="student-info-col">
                      <span>👤 {item.studentInfo?.name || 'Student'}</span>
                      <small>{item.studentInfo?.studentId || 'STU2026001'} • {item.studentInfo?.department || 'CS'}</small>
                    </div>
                  </td>
                  <td>📍 {item.location}</td>
                  <td>
                    <span className={`priority priority-${(item.priority || 'medium').toLowerCase()}`}>
                      {item.priority}
                    </span>
                  </td>
                  <td>📅 {item.date}</td>
                  <td>
                    <span
                      className={`status ${
                        item.status === 'Pending'
                          ? 'pending'
                          : item.status === 'In Progress'
                          ? 'progress'
                          : 'resolved'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <button className="manage-btn" onClick={() => openModal(item)}>
                      Manage / Update ➔
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Admin Action Modal */}
      {selectedComplaint && (
        <div className="modal-overlay" onClick={() => setSelectedComplaint(null)}>
          <div className="modal admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Manage Complaint ({selectedComplaint.id || selectedComplaint.complaintId})</h2>
              <button className="close-btn" onClick={() => setSelectedComplaint(null)}>
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-row">
                <span className="detail-label">Issue Title</span>
                <span className="detail-value">{selectedComplaint.title}</span>
              </div>

              <div className="detail-row">
                <span className="detail-label">Student Details</span>
                <span className="detail-value">
                  {selectedComplaint.studentInfo?.name} ({selectedComplaint.studentInfo?.email}) — {selectedComplaint.studentInfo?.studentId} ({selectedComplaint.studentInfo?.department})
                </span>
              </div>

              <div className="detail-row">
                <span className="detail-label">Location & Category</span>
                <span className="detail-value">
                  📍 {selectedComplaint.location} • 📁 {selectedComplaint.category}
                </span>
              </div>

              <div className="detail-row full-width">
                <span className="detail-label">Student Description</span>
                <p className="detail-description">{selectedComplaint.description}</p>
              </div>

              {selectedComplaint.image && (
                <div className="detail-row full-width">
                  <span className="detail-label">Attached Photo</span>
                  <img
                    src={selectedComplaint.image.startsWith('http') || selectedComplaint.image.startsWith('/uploads') ? selectedComplaint.image : `http://localhost:5000${selectedComplaint.image}`}
                    alt="Complaint photo"
                    className="detail-image"
                  />
                </div>
              )}

              <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '20px 0' }} />

              <form onSubmit={handleUpdateStatus} className="admin-update-form">
                <h3>🛠️ Update Status & Official Admin Response</h3>

                {updateSuccess && (
                  <div className="update-success-badge">
                    ✅ Status and admin response updated successfully!
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="admin-status-select">Complaint Status</label>
                  <select
                    id="admin-status-select"
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value)}
                    disabled={updating}
                  >
                    <option value="Pending">⏳ Pending</option>
                    <option value="In Progress">⚙️ In Progress</option>
                    <option value="Resolved">✅ Resolved</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="admin-response-note">Admin Response / Department Update</label>
                  <textarea
                    id="admin-response-note"
                    rows="3"
                    placeholder="Enter official resolution status note or staff update..."
                    value={responseInput}
                    onChange={(e) => setResponseInput(e.target.value)}
                    disabled={updating}
                  />
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setSelectedComplaint(null)}
                    disabled={updating}
                  >
                    Close
                  </button>
                  <button type="submit" className="submit-btn" disabled={updating}>
                    {updating ? 'Saving Updates...' : '💾 Save Status & Response'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
