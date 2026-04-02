const emotionKeywords = {
  sad: {
    keywords: [
      'sad', 'udaas', 'dukhi', 'cry', 'ro', 'lonely', 'akela', 'miss',
      'hurt', 'broken', 'depressed', 'upset', 'stressed', 'worried',
      'helpless', 'alone', 'nahi ho raha', 'thak gaya', 'thak gayi'
    ],
    weight: 1.5
  },
  happy: {
    keywords: [
      'happy', 'khush', 'maza', 'great', 'awesome', 'amazing', 'celebrate',
      'success', 'won', 'proud', 'mast', 'badhiya', 'shandaar', 'promotion'
    ],
    weight: 1.3
  },
  angry: {
    keywords: [
      'angry', 'gussa', 'irritated', 'annoyed', 'frustrated', 'hate',
      'unfair', 'cheated', 'betrayed', 'fed up', 'dhoka', 'bas yaar'
    ],
    weight: 1.4
  },
  confused: {
    keywords: [
      'confused', 'samajh nahi', 'kya karu', 'pata nahi', 'lost', 'stuck',
      'help', 'decide', 'dilemma', 'option'
    ],
    weight: 1.0
  },
  excited: {
    keywords: [
      'excited', 'cant wait', 'omg', 'wow', 'incredible', 'guess what',
      'suno suno', 'big news'
    ],
    weight: 1.2
  },
  love: {
    keywords: [
      'love', 'pyaar', 'crush', 'boyfriend', 'girlfriend', 'relationship',
      'dil', 'romantic', 'miss you'
    ],
    weight: 1.3
  }
};

function normalizeText(text) {
  return ` ${text
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordMatches(normalizedText, keyword) {
  const normalizedKeyword = keyword
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalizedKeyword) {
    return false;
  }

  const pattern = new RegExp(
    `(^|\\s)${escapeRegex(normalizedKeyword).replace(/\s+/g, '\\s+')}($|\\s)`
  );

  return pattern.test(normalizedText);
}

export function detectEmotion(text) {
  if (!text) return 'neutral';

  const normalizedText = normalizeText(text);
  let maxEmotion = 'neutral';
  let maxScore = 0;

  for (const [emotion, data] of Object.entries(emotionKeywords)) {
    let score = 0;

    for (const keyword of data.keywords) {
      if (keywordMatches(normalizedText, keyword)) {
        score += data.weight;
      }
    }

    if (score > maxScore) {
      maxScore = score;
      maxEmotion = emotion;
    }
  }

  return maxEmotion;
}

export function getEmotionEmoji(emotion) {
  const emojis = {
    sad: '😢',
    happy: '😊',
    angry: '😤',
    confused: '🤔',
    excited: '🤩',
    love: '💕',
    neutral: '💬'
  };

  return emojis[emotion] || '💬';
}
