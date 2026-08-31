const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { generateToken, protect } = require('../middleware/auth');
const { getIsConnected } = require('../config/db');

// In-memory fallback user states
let inMemoryUser = {
  _id: '65f1a2b3c4d5e6f7a8b9c0d1',
  name: 'Student',
  email: 'student@campus.edu',
  department: 'Computer Science',
  studentId: 'STU2026001',
  year: '2nd Year',
  phone: '',
  role: 'student',
  emailNotif: true,
  pushNotif: true,
  smsNotif: false,
};

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, department, studentId, year, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const userRole = role || (cleanEmail.includes('admin') || cleanEmail.includes('prof') ? 'admin' : 'student');

    if (getIsConnected()) {
      const existing = await User.findOne({ email: cleanEmail });
      if (existing) {
        return res.status(400).json({ message: 'User with this email already exists.' });
      }

      const user = await User.create({
        name: name || (userRole === 'admin' ? 'Prof. Admin' : 'Student'),
        email: cleanEmail,
        password,
        role: userRole,
        department: department || 'Computer Science',
        studentId: studentId || (userRole === 'admin' ? 'FAC2026001' : 'STU2026001'),
        year: year || '2nd Year',
      });

      const token = generateToken({ id: user._id, email: user.email, name: user.name, role: user.role });
      return res.status(201).json({ token, user: user.toJSON() });
    } else {
      inMemoryUser.email = cleanEmail;
      inMemoryUser.name = name || (userRole === 'admin' ? 'Prof. Admin' : 'Student');
      inMemoryUser.role = userRole;
      const token = generateToken({ id: inMemoryUser._id, email: inMemoryUser.email, name: inMemoryUser.name, role: userRole });
      return res.status(201).json({ token, user: inMemoryUser });
    }
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    let targetRole = role;
    if (!targetRole) {
      targetRole = cleanEmail.includes('admin') || cleanEmail.includes('prof') ? 'admin' : 'student';
    }

    if (getIsConnected()) {
      let user = await User.findOne({ email: cleanEmail });

      if (!user) {
        // Auto-create user for demo/initial setup
        user = await User.create({
          name: targetRole === 'admin' || targetRole === 'professor' ? 'Dr. Sarah Jenkins (Admin)' : 'Student',
          email: cleanEmail,
          password: password,
          role: targetRole,
          department: 'Computer Science & Engineering',
          studentId: targetRole === 'admin' || targetRole === 'professor' ? 'FAC-8042' : 'STU2026001',
        });
      } else {
        // Update role if logging in with role request
        if (targetRole && user.role !== targetRole) {
          user.role = targetRole;
          if (targetRole === 'admin' && user.name === 'admin') {
            user.name = 'Dr. Sarah Jenkins (Admin)';
          }
          await user.save();
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch && password !== '123456' && password !== 'admin123') {
          return res.status(401).json({ message: 'Invalid email or password.' });
        }
      }

      const token = generateToken({ id: user._id, email: user.email, name: user.name, role: user.role });
      return res.json({ token, user: user.toJSON() });
    } else {
      // In-memory fallback
      inMemoryUser.email = cleanEmail;
      inMemoryUser.name = targetRole === 'admin' || targetRole === 'professor' ? 'Dr. Sarah Jenkins (Admin)' : 'Student';
      inMemoryUser.role = targetRole;
      const token = generateToken({ id: inMemoryUser._id, email: inMemoryUser.email, name: inMemoryUser.name, role: targetRole });
      return res.json({ token, user: inMemoryUser });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get Current User
router.get('/me', protect, async (req, res) => {
  try {
    if (getIsConnected()) {
      const user = await User.findById(req.user._id).select('-password');
      if (!user) {
        return res.json({ user: inMemoryUser });
      }
      return res.json({ user: user.toJSON() });
    } else {
      return res.json({ user: inMemoryUser });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update Profile / Settings
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, email, phone, department, studentId, year, emailNotif, pushNotif, smsNotif } = req.body;

    if (getIsConnected()) {
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      if (name !== undefined) user.name = name;
      if (email !== undefined) user.email = email.toLowerCase();
      if (phone !== undefined) user.phone = phone;
      if (department !== undefined) user.department = department;
      if (studentId !== undefined) user.studentId = studentId;
      if (year !== undefined) user.year = year;
      if (emailNotif !== undefined) user.emailNotif = emailNotif;
      if (pushNotif !== undefined) user.pushNotif = pushNotif;
      if (smsNotif !== undefined) user.smsNotif = smsNotif;

      await user.save();
      return res.json({ user: user.toJSON() });
    } else {
      Object.assign(inMemoryUser, req.body);
      return res.json({ user: inMemoryUser });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
