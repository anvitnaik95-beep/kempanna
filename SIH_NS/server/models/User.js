const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  quizzesTaken: [{ quizId: String, date: Date }],
  plantings: [{ date: Date, verified: Boolean }],
});

module.exports = mongoose.model('User ', userSchema);