const User = require('../models/User');

// In-memory fallback when MongoDB is not available
const memoryStore = new Map();

async function getOrCreateUser(userId) {
  try {
    let user = await User.findOne({ userId });
    if (!user) {
      user = await User.create({ userId });
    }
    return user;
  } catch (error) {
    // Fallback to in-memory
    if (!memoryStore.has(userId)) {
      memoryStore.set(userId, {
        userId,
        name: 'Friend',
        conversations: [],
        moodHistory: [],
        lastSeen: new Date()
      });
    }
    return memoryStore.get(userId);
  }
}

async function saveMessage(userId, role, content, emotion = 'neutral') {
  const message = { role, content, emotion, timestamp: new Date() };

  try {
    await User.findOneAndUpdate(
      { userId },
      {
        $push: { conversations: message },
        $set: { lastSeen: new Date() }
      },
      { upsert: true }
    );
  } catch (error) {
    // Fallback to in-memory
    const user = await getOrCreateUser(userId);
    user.conversations.push(message);
    user.lastSeen = new Date();
  }

  return message;
}

async function saveMood(userId, mood, score) {
  try {
    await User.findOneAndUpdate(
      { userId },
      {
        $push: {
          moodHistory: { mood, score, timestamp: new Date() }
        }
      },
      { upsert: true }
    );
  } catch (error) {
    const user = await getOrCreateUser(userId);
    if (!user.moodHistory) user.moodHistory = [];
    user.moodHistory.push({ mood, score, timestamp: new Date() });
  }
}

async function getRecentConversations(userId, limit = 10) {
  try {
    const user = await User.findOne({ userId });
    if (!user) return [];
    return user.conversations.slice(-limit);
  } catch (error) {
    const user = memoryStore.get(userId);
    if (!user) return [];
    return user.conversations.slice(-limit);
  }
}

async function getLastMood(userId) {
  try {
    const user = await User.findOne({ userId });
    if (!user || !user.moodHistory.length) return null;
    return user.moodHistory[user.moodHistory.length - 1];
  } catch (error) {
    const user = memoryStore.get(userId);
    if (!user || !user.moodHistory || !user.moodHistory.length) return null;
    return user.moodHistory[user.moodHistory.length - 1];
  }
}

module.exports = {
  getOrCreateUser,
  saveMessage,
  saveMood,
  getRecentConversations,
  getLastMood
};
