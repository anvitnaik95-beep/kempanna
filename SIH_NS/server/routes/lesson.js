const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware');
const Lesson = require('../models/Lesson');

const router = express.Router();

// Get all lessons (for users)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const lessons = await Lesson.find();
    res.json(lessons);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: create a lesson
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { title, description, videoUrl, content } = req.body;
    const lesson = new Lesson({ title, description, videoUrl, content });
    await lesson.save();
    res.json({ message: 'Lesson created', lesson });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;