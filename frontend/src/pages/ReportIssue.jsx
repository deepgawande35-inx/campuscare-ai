import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createComplaintApi } from '../services/api';
import './ReportIssue.css';

const categories = [
  'Electrical',
  'Plumbing',
  'Cleanliness',
  'Infrastructure',
  'IT/Network',
  'Security',
  'Other',
];

const priorities = ['Low', 'Medium', 'High', 'Urgent'];

function ReportIssue({ onSubmit }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    category: '',
    description: '',
    location: '',
    priority: 'Medium',
    imageFile: null,
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm((prev) => ({ ...prev, imageFile: file }));
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setForm((prev) => ({ ...prev, imageFile: null }));
    setImagePreview(null);
  };

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Issue title is required';
    if (!form.category) newErrors.category = 'Please select a category';
    if (!form.description.trim())
      newErrors.description = 'Description is required';
    if (!form.location.trim()) newErrors.location = 'Location is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError('');

    try {
      const createdComplaint = await createComplaintApi({
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        location: form.location.trim(),
        priority: form.priority,
        imageFile: form.imageFile,
      });

      if (onSubmit) {
        onSubmit(createdComplaint);
      }

      setSubmitted(true);
      setTimeout(() => navigate('/complaints'), 1500);
    } catch (err) {
      console.error('Report submission error:', err);
      setApiError(err.message || 'Failed to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="report-issue-page">
        <div className="success-container">
          <div className="success-icon">✅</div>
          <h2>Report Submitted Successfully!</h2>
          <p>
            Your complaint has been saved to the database. Redirecting to My Complaints...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="report-issue-page">
      <div className="page-header">
        <h1>Report an Issue</h1>
        <p>
          Fill in the details below to report a campus issue. Our AI will route
          it to the right department.
        </p>
      </div>

      {apiError && (
        <div className="error-text" style={{ background: '#fef2f2', padding: '12px 16px', borderRadius: '10px', marginBottom: '20px', fontSize: '14px' }}>
          ⚠️ {apiError}
        </div>
      )}

      <form className="report-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="ri-title">Issue Title *</label>
          <input
            type="text"
            id="ri-title"
            name="title"
            placeholder="e.g., Broken window in Room 301"
            value={form.title}
            onChange={handleChange}
            className={errors.title ? 'error' : ''}
            disabled={submitting}
          />
          {errors.title && <span className="error-text">{errors.title}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="ri-category">Category *</label>
            <select
              id="ri-category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className={errors.category ? 'error' : ''}
              disabled={submitting}
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <span className="error-text">{errors.category}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="ri-priority">Priority</label>
            <select
              id="ri-priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              disabled={submitting}
            >
              {priorities.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="ri-location">Campus Location *</label>
          <input
            type="text"
            id="ri-location"
            name="location"
            placeholder="e.g., Block A, Room 204, Library"
            value={form.location}
            onChange={handleChange}
            className={errors.location ? 'error' : ''}
            disabled={submitting}
          />
          {errors.location && (
            <span className="error-text">{errors.location}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="ri-description">Description *</label>
          <textarea
            id="ri-description"
            name="description"
            rows="5"
            placeholder="Describe the issue in detail..."
            value={form.description}
            onChange={handleChange}
            className={errors.description ? 'error' : ''}
            disabled={submitting}
          />
          {errors.description && (
            <span className="error-text">{errors.description}</span>
          )}
        </div>

        <div className="form-group">
          <label>Attach Image (Optional)</label>
          <div className="image-upload-area">
            {imagePreview ? (
              <div className="image-preview">
                <img src={imagePreview} alt="Preview" />
                <button
                  type="button"
                  className="remove-image"
                  onClick={removeImage}
                  disabled={submitting}
                >
                  ✕
                </button>
              </div>
            ) : (
              <label htmlFor="ri-image" className="upload-label">
                <span className="upload-icon">📷</span>
                <span>Click to upload an image</span>
                <small>PNG, JPG up to 5MB</small>
              </label>
            )}
            <input
              type="file"
              id="ri-image"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: 'none' }}
              disabled={submitting}
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => navigate('/')}
            disabled={submitting}
          >
            Cancel
          </button>
          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting ? 'Submitting Report...' : '📢 Submit Report'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ReportIssue;
