const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { getIsConnected } = require('../config/db');

// Multer storage configuration for images
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    cb(null, ext && mime);
  },
});

// Seed data for initial complaints
const seedComplaints = [
  {
    _id: '65f1a2b3c4d5e6f7a8b9c001',
    complaintId: 'CC-1001',
    id: 'CC-1001',
    title: 'Classroom Light Not Working',
    category: 'Electrical',
    description:
      'The lights in Room 204 are not functioning properly. Multiple tube lights are flickering and some are completely off, making it difficult to study.',
    location: 'Room 204',
    priority: 'Medium',
    status: 'Pending',
    date: '2026-08-29',
    adminResponse: '',
    studentInfo: {
      name: 'Rahul Sharma',
      email: 'rahul.s@campus.edu',
      studentId: 'STU2026014',
      department: 'Computer Science',
    },
    image: null,
  },
  {
    _id: '65f1a2b3c4d5e6f7a8b9c002',
    complaintId: 'CC-1002',
    id: 'CC-1002',
    title: 'Water Leakage',
    category: 'Plumbing',
    description:
      'Significant water leaking from the ceiling in Block B corridor near Room 105. The floor is becoming slippery and dangerous.',
    location: 'Block B',
    priority: 'High',
    status: 'In Progress',
    date: '2026-08-28',
    adminResponse: 'Electrician dispatched. Work in progress.',
    studentInfo: {
      name: 'Ananya Verma',
      email: 'ananya.v@campus.edu',
      studentId: 'STU2026022',
      department: 'Civil Engineering',
    },
    image: null,
  },
  {
    _id: '65f1a2b3c4d5e6f7a8b9c003',
    complaintId: 'CC-1003',
    id: 'CC-1003',
    title: 'Overflowing Dustbin',
    category: 'Cleanliness',
    description:
      'The dustbins near the canteen entrance have been overflowing since morning. It is causing bad odor and unhygienic conditions.',
    location: 'Canteen',
    priority: 'Low',
    status: 'Resolved',
    date: '2026-08-27',
    adminResponse: 'Sanitation staff cleared the bins and disinfected the area.',
    studentInfo: {
      name: 'Vikram Singh',
      email: 'vikram.s@campus.edu',
      studentId: 'STU2026089',
      department: 'Mechanical Engineering',
    },
    image: null,
  },
];

let inMemoryComplaints = [...seedComplaints];

// Helper to seed MongoDB on startup if empty
const seedDBIfEmpty = async () => {
  if (getIsConnected()) {
    try {
      const count = await Complaint.countDocuments();
      if (count === 0) {
        await Complaint.insertMany(
          seedComplaints.map((c) => ({
            complaintId: c.complaintId,
            title: c.title,
            category: c.category,
            description: c.description,
            location: c.location,
            priority: c.priority,
            status: c.status,
            date: c.date,
            adminResponse: c.adminResponse,
            studentInfo: c.studentInfo,
          }))
        );
        console.log('🌱 Seeded 3 initial complaints with student info into MongoDB');
      }
    } catch (err) {
      console.warn('Seed warning:', err.message);
    }
  }
};

// GET all complaints
router.get('/', protect, async (req, res) => {
  try {
    const { status, category, search } = req.query;

    if (getIsConnected()) {
      await seedDBIfEmpty();
      const filter = {};
      if (status && status !== 'All') filter.status = status;
      if (category && category !== 'All') filter.category = category;

      let complaints = await Complaint.find(filter)
        .populate('user', 'name email studentId department')
        .sort({ createdAt: -1 });

      if (search) {
        const s = search.toLowerCase();
        complaints = complaints.filter(
          (c) =>
            c.title.toLowerCase().includes(s) ||
            c.complaintId.toLowerCase().includes(s) ||
            c.category.toLowerCase().includes(s) ||
            c.location.toLowerCase().includes(s) ||
            (c.studentInfo?.name && c.studentInfo.name.toLowerCase().includes(s))
        );
      }

      // Map output format for frontend compatibility
      const formatted = complaints.map((c) => ({
        _id: c._id,
        id: c.complaintId || `CC-${c._id.toString().slice(-4)}`,
        complaintId: c.complaintId || `CC-${c._id.toString().slice(-4)}`,
        title: c.title,
        category: c.category,
        description: c.description,
        location: c.location,
        priority: c.priority,
        status: c.status,
        date: c.date || c.createdAt.toISOString().split('T')[0],
        adminResponse: c.adminResponse || '',
        studentInfo: c.studentInfo || {
          name: c.user?.name || 'Student',
          email: c.user?.email || 'student@campus.edu',
          studentId: c.user?.studentId || 'STU2026001',
          department: c.user?.department || 'Computer Science',
        },
        image: c.image,
      }));

      return res.json(formatted);
    } else {
      // In-memory mode
      let list = [...inMemoryComplaints];
      if (status && status !== 'All') {
        list = list.filter((c) => c.status === status);
      }
      if (category && category !== 'All') {
        list = list.filter((c) => c.category === category);
      }
      if (search) {
        const s = search.toLowerCase();
        list = list.filter(
          (c) =>
            c.title.toLowerCase().includes(s) ||
            c.id.toLowerCase().includes(s) ||
            c.category.toLowerCase().includes(s) ||
            c.location.toLowerCase().includes(s) ||
            (c.studentInfo?.name && c.studentInfo.name.toLowerCase().includes(s))
        );
      }
      return res.json(list);
    }
  } catch (error) {
    console.error('GET /api/complaints error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST Create complaint
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { title, category, description, location, priority } = req.body;

    if (!title || !category || !description || !location) {
      return res.status(400).json({ message: 'Title, category, description, and location are required.' });
    }

    const uniqueNum = Math.floor(1000 + Math.random() * 9000);
    const complaintId = `CC-${uniqueNum}`;
    const dateStr = new Date().toISOString().split('T')[0];
    const imagePath = req.file ? `/uploads/${req.file.filename}` : req.body.image || null;

    const studentInfo = {
      name: req.user.name || 'Student',
      email: req.user.email || 'student@campus.edu',
      studentId: req.user.studentId || 'STU2026001',
      department: req.user.department || 'Computer Science',
    };

    if (getIsConnected()) {
      const newComplaint = await Complaint.create({
        complaintId,
        title: title.trim(),
        category,
        description: description.trim(),
        location: location.trim(),
        priority: priority || 'Medium',
        status: 'Pending',
        adminResponse: '',
        studentInfo,
        image: imagePath,
        user: req.user._id,
        date: dateStr,
      });

      const formatted = {
        _id: newComplaint._id,
        id: newComplaint.complaintId,
        complaintId: newComplaint.complaintId,
        title: newComplaint.title,
        category: newComplaint.category,
        description: newComplaint.description,
        location: newComplaint.location,
        priority: newComplaint.priority,
        status: newComplaint.status,
        date: newComplaint.date,
        adminResponse: newComplaint.adminResponse,
        studentInfo: newComplaint.studentInfo,
        image: newComplaint.image,
      };

      return res.status(201).json(formatted);
    } else {
      // In-memory mode
      const newComplaint = {
        _id: `mem-${Date.now()}`,
        id: complaintId,
        complaintId,
        title: title.trim(),
        category,
        description: description.trim(),
        location: location.trim(),
        priority: priority || 'Medium',
        status: 'Pending',
        date: dateStr,
        adminResponse: '',
        studentInfo,
        image: imagePath,
      };

      inMemoryComplaints.unshift(newComplaint);
      return res.status(201).json(newComplaint);
    }
  } catch (error) {
    console.error('POST /api/complaints error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT Update complaint status / admin response (Admin / Professor)
router.put('/:id/status', protect, async (req, res) => {
  try {
    const targetId = req.params.id;
    const { status, adminResponse } = req.body;

    if (getIsConnected()) {
      let complaint = await Complaint.findOne({
        $or: [{ _id: targetId.match(/^[0-9a-fA-F]{24}$/) ? targetId : null }, { complaintId: targetId }],
      });

      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found' });
      }

      if (status) complaint.status = status;
      if (adminResponse !== undefined) complaint.adminResponse = adminResponse;

      await complaint.save();

      return res.json({
        _id: complaint._id,
        id: complaint.complaintId,
        complaintId: complaint.complaintId,
        title: complaint.title,
        category: complaint.category,
        description: complaint.description,
        location: complaint.location,
        priority: complaint.priority,
        status: complaint.status,
        date: complaint.date,
        adminResponse: complaint.adminResponse,
        studentInfo: complaint.studentInfo,
        image: complaint.image,
      });
    } else {
      const idx = inMemoryComplaints.findIndex((x) => x.id === targetId || x._id === targetId);
      if (idx === -1) {
        return res.status(404).json({ message: 'Complaint not found' });
      }

      if (status) inMemoryComplaints[idx].status = status;
      if (adminResponse !== undefined) inMemoryComplaints[idx].adminResponse = adminResponse;

      return res.json(inMemoryComplaints[idx]);
    }
  } catch (error) {
    console.error('PUT /api/complaints/:id/status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET single complaint by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const targetId = req.params.id;

    if (getIsConnected()) {
      let c = await Complaint.findOne({
        $or: [{ _id: targetId.match(/^[0-9a-fA-F]{24}$/) ? targetId : null }, { complaintId: targetId }],
      }).populate('user', 'name email studentId department');
      if (!c) return res.status(404).json({ message: 'Complaint not found' });
      return res.json({
        _id: c._id,
        id: c.complaintId,
        complaintId: c.complaintId,
        title: c.title,
        category: c.category,
        description: c.description,
        location: c.location,
        priority: c.priority,
        status: c.status,
        date: c.date,
        adminResponse: c.adminResponse || '',
        studentInfo: c.studentInfo || {
          name: c.user?.name || 'Student',
          email: c.user?.email || 'student@campus.edu',
          studentId: c.user?.studentId || 'STU2026001',
          department: c.user?.department || 'Computer Science',
        },
        image: c.image,
      });
    } else {
      const c = inMemoryComplaints.find((x) => x.id === targetId || x._id === targetId);
      if (!c) return res.status(404).json({ message: 'Complaint not found' });
      return res.json(c);
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
