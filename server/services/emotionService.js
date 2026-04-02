const emotionKeywords = {
  sad: {
    keywords: [
      'sad', 'udaas', 'dukhi', 'cry', 'ro', 'rona', 'lonely', 'akela', 'akeli',
      'miss', 'hurt', 'dard', 'toot', 'broken', 'depressed', 'upset', 'naraz',
      'disappointed', 'pareshan', 'tensed', 'stressed', 'anxious', 'worried',
      'dar', 'scared', 'weak', 'kamzor', 'helpless', 'hopeless', 'nahi ho raha',
      'thak gaya', 'thak gayi', 'give up', 'alone', 'no one', 'koi nahi'
    ],
    weight: 1.5
  },
  happy: {
    keywords: [
      'happy', 'khush', 'maza', 'yay', 'great', 'awesome', 'amazing',
      'fantastic', 'wonderful', 'celebrate', 'party', 'success', 'won',
      'jeeta', 'jeeti', 'promotion', 'badhiya', 'mast', 'shandaar',
      'kamaal', 'proud', 'good news', 'dream come true'
    ],
    weight: 1.3
  },
  angry: {
    keywords: [
      'angry', 'gussa', 'irritated', 'annoyed', 'frustrated', 'hate',
      'nafrat', 'chidh', 'stupid', 'unfair', 'galat', 'cheated', 'betrayed',
      'dhoka', 'liar', 'jhootha', 'fed up', 'enough', 'bas yaar'
    ],
    weight: 1.4
  },
  confused: {
    keywords: [
      'confused', 'samajh nahi', 'kya karu', 'pata nahi', 'lost', 'stuck',
      'help', 'guide', 'advice', 'suggest', 'what to do', 'decide',
      'dilemma', 'option', 'choice', 'mushkil'
    ],
    weight: 1.0
  },
  excited: {
    keywords: [
      'excited', 'cant wait', 'omg', 'wow', 'incredible', 'unbelievable',
      'guess what', 'suno suno', 'big news', 'happening'
    ],
    weight: 1.2
  },
  love: {
    keywords: [
      'love', 'pyaar', 'crush', 'boyfriend', 'girlfriend', 'relationship',
      'date', 'propose', 'dil', 'heart', 'romantic', 'miss you',
      'tumhari yaad', 'special', 'soulmate'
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

function detectEmotion(text) {
  if (!text) return { emotion: 'neutral', score: 0, keywords: [] };

  const normalizedText = normalizeText(text);
  const scores = {};
  const foundKeywords = {};

  for (const [emotion, data] of Object.entries(emotionKeywords)) {
    scores[emotion] = 0;
    foundKeywords[emotion] = [];

    for (const keyword of data.keywords) {
      if (keywordMatches(normalizedText, keyword)) {
        scores[emotion] += data.weight;
        foundKeywords[emotion].push(keyword);
      }
    }
  }

  let maxEmotion = 'neutral';
  let maxScore = 0;

  for (const [emotion, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      maxEmotion = emotion;
    }
  }

  return {
    emotion: maxEmotion,
    score: Math.min(maxScore / 3, 1),
    keywords: foundKeywords[maxEmotion] || [],
    allScores: scores
  };
}

module.exports = { detectEmotion };
