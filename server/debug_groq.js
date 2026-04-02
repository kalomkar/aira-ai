require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

// Connect to mock DB so memoryService doesn't crash or hang
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/aira')
  .then(() => console.log('DB connected for test'))
  .catch(err => console.error('DB error:', err));

const { generateResponse } = require('./services/aiService');

async function debugGroq() {
  console.log('Testing Groq... API Key starts with:', process.env.GROQ_API_KEY ? process.env.GROQ_API_KEY.substring(0, 8) : 'MISSING');
  try {
    const aiReply = await generateResponse('test1234', 'mera aaj bohot bura din tha', 'sad');
    console.log('AI Reply:', aiReply);
  } catch (error) {
    console.error('Test script Error:', error);
  }
  process.exit(0);
}

setTimeout(debugGroq, 1000);
