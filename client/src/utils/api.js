const USER_ID_STORAGE_KEY = 'aira_user_id';

function resolveApiBase() {
  const envBase = import.meta.env.VITE_API_BASE;

  if (envBase) {
    return envBase;
  }

  if (typeof window === 'undefined') {
    return 'http://localhost:5000/api';
  }

  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return `${window.location.protocol}//${window.location.hostname}:5000/api`;
  }

  return `${window.location.origin}/api`;
}

function getOrCreateUserId() {
  if (typeof window === 'undefined') {
    return 'default_user';
  }

  let userId = window.localStorage.getItem(USER_ID_STORAGE_KEY);

  if (!userId) {
    userId = window.crypto?.randomUUID?.() || `user_${Date.now()}`;
    window.localStorage.setItem(USER_ID_STORAGE_KEY, userId);
  }

  return userId;
}

const API_BASE = resolveApiBase().replace(/\/$/, '');

export async function sendMessage(message, options = {}) {
  const normalizedOptions =
    typeof options === 'string' ? { userId: options } : options;

  const {
    userId = getOrCreateUserId(),
    visualContext = null
  } = normalizedOptions;

  try {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, userId, visualContext })
    });

    if (!response.ok) {
      throw new Error('Server error');
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    return {
      reply: getFallbackReply(message),
      emotion: 'neutral',
      emotionScore: 0,
      keywords: []
    };
  }
}

export async function getChatHistory(userId = getOrCreateUserId()) {
  try {
    const response = await fetch(`${API_BASE}/chat/history?userId=${userId}`);
    if (!response.ok) throw new Error('Server error');
    return await response.json();
  } catch (error) {
    return { conversations: [] };
  }
}

function getFallbackReply(message) {
  const lower = message.toLowerCase();

  if (['sad', 'upset', 'cry', 'lonely', 'alone', 'udaas', 'dukhi'].some((w) => lower.includes(w))) {
    return "Hey... kya hua yaar? Main hoon na tumhare saath. Batao mujhe, I'm here for you.";
  }
  if (['happy', 'great', 'amazing', 'awesome', 'khush', 'maza'].some((w) => lower.includes(w))) {
    return "OMG yaar! That's so amazing! I'm so happy for you! Tell me more!";
  }
  if (['angry', 'frustrated', 'gussa', 'irritated'].some((w) => lower.includes(w))) {
    return 'Arre yaar... I totally understand. Tumhara frustration valid hai. Batao kya hua?';
  }
  if (['confused', 'help', 'kya karu', 'samajh nahi'].some((w) => lower.includes(w))) {
    return 'Hmm chal sochte hain saath mein. Batao kya options hain?';
  }

  return 'Haan batao yaar! Main sun rahi hoon. Kya chal raha hai?';
}
