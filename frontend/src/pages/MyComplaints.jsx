import { useState } from 'react';
import './MyComplaints.css';

function MyComplaints({ complaints }) {
  const [filter, setFilter] = useState('All');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredComplaints = complaints
    .filter((c) => filter === 'All' || c.status === filter)
    .filter(
      (c) =>
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.category.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const statusFilters = ['All', 'Pending', 'In Progress', 'Resolved'];

  return (
    <div className="complaints-page">
      <div className="page-header">
        <h1>My Complaints</h1>
        <p>Track and manage all your submitted complaints</p>
      </div>

      <div className="complaints-toolbar">
        <div className="search-box">
          <span>🔍</span>
          <input
            type="text"
            placeholder="Search by title, ID, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-tabs">
          {statusFilters.map((s) => (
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

      {filteredComplaints.length === 0 ? (
        <div className="empty-state">
          <span>📋</span>
          <h3>No complaints found</h3>
          <p>
            {filter !== 'All'
              ? `No ${filter.toLowerCase()} complaints.`
              : "You haven't submitted any complaints yet."}
          </p>
        </div>
      ) : (
        <div className="complaints-list">
          {filteredComplaints.map((complaint) => (
            <div className="complaint-card" key={complaint.id}>
              <div className="complaint-header">
                <span className="complaint-id">{complaint.id}</span>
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
              <h3>{complaint.title}</h3>
              <div className="complaint-meta">
                <span>📁 {complaint.category}</span>
                <span>📍 {complaint.location}</span>
                <span>📅 {complaint.date}</span>
              </div>
              <div className="complaint-footer">
                <span
                  className={`priority priority-${complaint.priority.toLowerCase()}`}
                >
                  {complaint.priority} Priority
                </span>
                <button
                  className="details-btn"
                  onClick={() => setSelectedComplaint(complaint)}
                >
                  View Details →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedComplaint && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedComplaint(null)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Complaint Details</h2>
              <button
                className="close-btn"
                onClick={() => setSelectedComplaint(null)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <span className="detail-label">Complaint ID</span>
                <span className="detail-value">{selectedComplaint.id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Title</span>
                <span className="detail-value">{selectedComplaint.title}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Category</span>
                <span className="detail-value">
                  {selectedComplaint.category}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Location</span>
                <span className="detail-value">
                  {selectedComplaint.location}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Priority</span>
                <span
                  className={`detail-value priority priority-${selectedComplaint.priority.toLowerCase()}`}
                >
                  {selectedComplaint.priority}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Status</span>
                <span
                  className={`detail-value status ${
                    selectedComplaint.status === 'Pending'
                      ? 'pending'
                      : selectedComplaint.status === 'In Progress'
                      ? 'progress'
                      : 'resolved'
                  }`}
                >
                  {selectedComplaint.status}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Date</span>
                <span className="detail-value">{selectedComplaint.date}</span>
              </div>
              <div className="detail-row full-width">
                <span className="detail-label">Description</span>
                <p className="detail-description">
                  {selectedComplaint.description}
                </p>
              </div>
              {selectedComplaint.adminResponse && (
                <div className="detail-row full-width" style={{ background: '#f0fdf4', padding: '14px', borderRadius: '10px', border: '1px solid #bbf7d0', marginTop: '10px' }}>
                  <span className="detail-label" style={{ color: '#15803d', fontWeight: '700' }}>🛡️ Official Admin Response</span>
                  <p className="detail-description" style={{ color: '#166534', fontWeight: '500' }}>
                    {selectedComplaint.adminResponse}
                  </p>
                </div>
              )}
              {selectedComplaint.image && (
                <div className="detail-row full-width">
                  <span className="detail-label">Attached Image</span>
                  <img
                    src={selectedComplaint.image.startsWith('http') || selectedComplaint.image.startsWith('/uploads') ? selectedComplaint.image : `http://localhost:5000${selectedComplaint.image}`}
                    alt="Complaint"
                    className="detail-image"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyComplaints;
