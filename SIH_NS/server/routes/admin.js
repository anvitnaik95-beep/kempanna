const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware');
const User = require('../models/User');

const router = express.Router();

// Get all users and their analytics
router.get('/users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find({}, '-passwordHash');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;