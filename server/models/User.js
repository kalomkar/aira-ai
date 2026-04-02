const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  emotion: { type: String, default: 'neutral' },
  timestamp: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  name: { type: String, default: 'Friend' },
  preferences: {
    voiceEnabled: { type: Boolean, default: true },
    language: { type: String, default: 'hinglish' }
  },
  moodHistory: [{
    mood: String,
    score: Number,
    timestamp: { type: Date, default: Date.now }
  }],
  conversations: [messageSchema],
  createdAt: { type: Date, default: Date.now },
  lastSeen: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
