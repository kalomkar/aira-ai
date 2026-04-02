const express = require('express');
const router = express.Router();
const { detectEmotion } = require('../services/emotionService');
const { generateResponse } = require('../services/aiService');
const { saveMessage, saveMood, getRecentConversations } = require('../services/memoryService');

router.post('/', async (req, res) => {
  try {
    const {
      message,
      userId = 'default_user',
      visualContext = null
    } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const emotionResult = detectEmotion(message);

    await saveMessage(userId, 'user', message, emotionResult.emotion);

    if (emotionResult.emotion !== 'neutral') {
      await saveMood(userId, emotionResult.emotion, emotionResult.score);
    }

    const aiReply = await generateResponse(
      userId,
      message,
      emotionResult.emotion,
      visualContext
    );

    await saveMessage(userId, 'assistant', aiReply, emotionResult.emotion);

    res.json({
      reply: aiReply,
      emotion: emotionResult.emotion,
      emotionScore: emotionResult.score,
      keywords: emotionResult.keywords
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      error: 'Something went wrong',
      reply: 'Oops yaar... kuch technical problem aa gayi. Ek baar phir try karo na?'
    });
  }
});

router.get('/history', async (req, res) => {
  try {
    const { userId = 'default_user' } = req.query;
    const conversations = await getRecentConversations(userId, 50);
    res.json({ conversations });
  } catch (error) {
    res.status(500).json({ error: 'Could not fetch history' });
  }
});

module.exports = router;
