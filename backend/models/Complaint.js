const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    complaintId: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['Electrical', 'Plumbing', 'Cleanliness', 'Infrastructure', 'IT/Network', 'Security', 'Other'],
      default: 'Other',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved'],
      default: 'Pending',
    },
    location: { type: String, required: true, default: 'Campus Building' },
    image: { type: String, default: null },
    adminResponse: { type: String, default: '' },
    studentInfo: {
      name: { type: String, default: 'Student' },
      email: { type: String, default: 'student@campus.edu' },
      studentId: { type: String, default: 'STU2026001' },
      department: { type: String, default: 'Computer Science' },
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    date: { type: String, default: () => new Date().toISOString().split('T')[0] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Complaint', complaintSchema);
