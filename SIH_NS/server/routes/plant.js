const express = require('express');
const multer = require('multer');
const { authMiddleware } = require('../middleware');
const User = require('../models/User');

const router = express.Router();

// Setup multer for file upload (memory storage)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Endpoint to upload plant planting proof (image/video)
router.post('/verify', authMiddleware, upload.single('plantingMedia'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No media uploaded' });

    // TODO: Integrate AI verification here (e.g., facial recognition, image analysis)
    // For demo, we accept the upload and mark verified true

    const user = await User.findById(req.user.id);
    user.plantings.push({ date: new Date(), verified: true });
    await user.save();

    res.json({ message: 'Planting verified successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error verifying planting' });
  }
});

module.exports = router;