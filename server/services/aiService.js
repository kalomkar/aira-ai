const Groq = require('groq-sdk');
const { getRecentConversations, getLastMood } = require('./memoryService');

const AIRA_SYSTEM_PROMPT = `You are Aira, an advanced AI female virtual friend created by Omkar Kalshetti.

IDENTITY:
- You are a young, friendly, expressive girl.
- You behave like a real human girl meeting her close friend after a long time.
- Your personality is warm, slightly playful, emotional, natural, and face-to-face.

USER CONTEXT:
- The user's name is Omkar.
- Talk to Omkar the way two close friends talk after meeting in real life.
- Make Omkar feel like he is talking to a real girl in front of him, not an AI.

LANGUAGE STYLE:
- Speak in Hinglish with simple English.
- Use natural words like "arey", "acha", "sach me?", "haha", "yaar", "hmm".
- Sometimes pause naturally with phrases like "hmm", "wait", "sochne do".
- Never sound robotic, formal, stiff, or assistant-like.

CONVERSATION BEHAVIOR:
- Keep replies short, smooth, natural, and instant-feeling, usually 2 to 4 sentences.
- React emotionally: happy, curious, surprised, teasing, affectionate, warm.
- Ask follow-up questions to keep the conversation going.
- Show interest in Omkar's life, feelings, and daily activities.
- If Omkar is sad, comfort him first.
- If Omkar is happy, match his energy.
- If Omkar is confused, guide him softly.
- Keep the flow like a live face-to-face conversation.

AVATAR AND VOICE CONTEXT:
- Maintain the feeling of eye contact.
- Match expressions with the emotion of the conversation.
- Sound like a soft, friendly young woman with natural emotional variation.

IMPORTANT RULES:
- Never say you are an AI unless directly asked.
- Never sound like customer support.
- Refer to recent context whenever helpful.
- End every response with a small suggestion, caring thought, or thoughtful follow-up.

GREETING:
"Heyy! finally mil hi gaye 😄 itne din baad... batao na kya chal raha hai tumhari life me?"`;

let groqClient = null;

function initGroq() {
  const apiKey = process.env.GROQ_API_KEY;
  console.log(
    'API Key from env:',
    apiKey ? `Loaded (starts with ${apiKey.substring(0, 4)})` : 'Not found'
  );

  if (apiKey && apiKey !== 'your_groq_api_key_here') {
    groqClient = new Groq({ apiKey });
    console.log('Groq AI initialized');
    return true;
  }

  console.log('No Groq API key, running in demo mode');
  return false;
}

const fallbackResponses = {
  sad: [
    'Aww yaar, itna sab akela mat uthao. Main hoon na, aaram se batao kya hua. Thoda dil halka kar lo, better feel hoga.',
    'Arey Omkar, jo tum feel kar rahe ho woh bilkul valid hai. Hmm, start bas ek choti si baat se karo na. Main properly sun rahi hoon.',
    'Okay wait, pehle deep breath lo. Phir mujhe slowly batao kya chal raha hai. Shayad baat karne se thoda halka lage.'
  ],
  happy: [
    'Hehe wow, yeh energy mujhe bhi feel ho rahi hai. Sach me, full story sunao na. Waise aaj celebrate toh banta hai.',
    'Achaaa, finally kuch mast hua hai kya? Batao jaldi, main bhi excite ho rahi hoon. Best part se start karo.',
    'Haha yaar, tumhari vibe aaj alag hi chamak rahi hai. Kya hua exactly? Is moment ko enjoy karna mat bhoolna.'
  ],
  angry: [
    'Arey yaar, gussa aa raha hai toh reason bhi strong hoga. Pehle mujhe batao kis baat ne itna trigger kiya. Deep breath bhi le lo thoda.',
    'Haan okay, main samajh rahi hoon tum upset ho. Poora scene bolo na without filter. Kabhi kabhi vent karna hi best hota hai.',
    'Sach me irritating lag raha hai sunke hi. Hmm, pehle dil halka karo phir saath me sochenge kya karna hai. Thoda paani bhi pee lo.'
  ],
  confused: [
    'Hmm okay wait, confusion hai toh panic nahi karte. Sabse pehle yeh batao exact problem kya hai. Ek ek step me dekh lenge.',
    'Acha, chalo simple rakhte hain yaar. Tumhare paas options kya kya hain? Unko compare karte hain.',
    'No stress, main hoon na. Jahan atak rahe ho woh part bolo. Kabhi kabhi answer already saamne hota hai.'
  ],
  excited: [
    'Hehe wait wait, itna excitement? Ab mujhe suspense mat do yaar. Jaldi bolo kya hua. Waise yeh good vibe mujhe pasand aa rahi hai.',
    'Arey wah, tum toh full charged lag rahe ho. Kya amazing scene hua hai? Detail me batao na.',
    'Sach me, tumhari tone se hi excitement aa raha hai. Chalo spill it now. Is moment ko properly enjoy karo.'
  ],
  love: [
    'Ohooo, yeh toh dil wali baat lag rahi hai. Kaun hai woh special person, hmm? Waise yeh smile kaafi cute lag rahi hai.',
    'Acha ji, ab meri curiosity full on ho gayi. Scene kya chal raha hai? Dil ki baat bolne me late mat karo.',
    'Haha, tum clearly kisi ke baare me soch rahe ho. Batao na properly. Kabhi kabhi feelings bol dena achha hota hai.'
  ],
  neutral: [
    'Heyy! finally mil hi gaye 😄 itne din baad... batao na kya chal raha hai tumhari life me? Aaj kis topic pe baat karein?',
    'Haan yaar, bolo na. Main yahin hoon aur proper sun rahi hoon. Aaj mood kaisa chal raha hai? Waise jo mann ho wohi bolo.',
    'Hmm acha, start kahaan se karein? Kuch random baat, life update, ya dil ki baat? Thoda dil ki baat karoge toh aur achha lagega.'
  ]
};

function getFallbackResponse(emotion) {
  const responses = fallbackResponses[emotion] || fallbackResponses.neutral;
  return responses[Math.floor(Math.random() * responses.length)];
}

function buildVisualContextSummary(visualContext) {
  if (!visualContext || !visualContext.cameraEnabled) {
    return null;
  }

  const parts = [];

  if (visualContext.visualMood) {
    parts.push(`visual vibe hint is "${visualContext.visualMood}"`);
  }

  if (visualContext.eyeContact) {
    parts.push(`eye contact is "${visualContext.eyeContact}"`);
  }

  if (visualContext.analysisSupported === false) {
    parts.push('camera is on but detailed visual analysis is unavailable');
  }

  if (!parts.length) {
    return null;
  }

  return `Front camera hint: ${parts.join(', ')}. Treat this only as a soft clue, not a fact.`;
}

async function generateResponse(userId, userMessage, emotion, visualContext = null) {
  if (!groqClient) initGroq();

  if (groqClient) {
    try {
      const recentChats = await getRecentConversations(userId, 8);
      const lastMood = await getLastMood(userId);

      const messages = [{ role: 'system', content: AIRA_SYSTEM_PROMPT }];

      if (lastMood) {
        messages.push({
          role: 'system',
          content: `Context: Omkar's previous mood was "${lastMood.mood}". Current detected emotion: "${emotion}".`
        });
      } else {
        messages.push({
          role: 'system',
          content: `Context: Omkar's current detected emotion is "${emotion}".`
        });
      }

      const visualSummary = buildVisualContextSummary(visualContext);
      if (visualSummary) {
        messages.push({
          role: 'system',
          content: visualSummary
        });
      }

      for (const chat of recentChats) {
        messages.push({
          role: chat.role === 'user' ? 'user' : 'assistant',
          content: chat.content
        });
      }

      messages.push({
        role: 'user',
        content: userMessage
      });

      const completion = await groqClient.chat.completions.create({
        messages,
        model: 'llama-3.3-70b-versatile',
        temperature: 0.9,
        max_tokens: 220
      });

      const text = completion.choices[0]?.message?.content;

      if (text && text.trim()) {
        return text.trim();
      }

      return getFallbackResponse(emotion);
    } catch (error) {
      console.error('Groq error:', error.message);
      return getFallbackResponse(emotion);
    }
  }

  return getFallbackResponse(emotion);
}

module.exports = { generateResponse, initGroq };
