const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getIsConnected } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'campuscare_ai_secret_key_2026_super_secure';

const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, token missing' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    if (getIsConnected()) {
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        // Fallback user object if DB user was removed
        req.user = { _id: decoded.id, id: decoded.id, email: decoded.email || 'student@campus.edu', name: decoded.name || 'Student' };
      } else {
        req.user = user;
      }
    } else {
      req.user = { _id: decoded.id, id: decoded.id, email: decoded.email || 'student@campus.edu', name: decoded.name || 'Student' };
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token invalid or expired' });
  }
};

const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};

module.exports = { protect, generateToken };
