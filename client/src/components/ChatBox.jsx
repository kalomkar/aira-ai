import React, { useEffect, useRef, useState } from 'react';
import MessageBubble from './MessageBubble';
import Avatar from './Avatar';
import { getChatHistory, sendMessage } from '../utils/api';
import { detectEmotion, getEmotionEmoji } from '../utils/emotion';
import { createCameraSession, isCameraSupported } from '../utils/camera';
import {
  speak,
  stopSpeaking,
  isSpeaking,
  createWakeWordListener,
  isWakeWordSupported
} from '../utils/speech';

const DEFAULT_SUGGESTIONS = [
  'Aaj bas tumse baat karni thi',
  'Mera mood thoda off hai',
  'Mujhe thoda hasa do na'
];

const STAGE_LAYOUT_KEY = 'aira-stage-layout';

function createGreetingMessage() {
  return {
    role: 'assistant',
    content: "Heyy! finally mil hi gaye \u{1F604} itne din baad... batao na kya chal raha hai tumhari life me?",
    emotion: 'happy',
    timestamp: new Date().toISOString()
  };
}

function getInitialStageLayout() {
  if (typeof window === 'undefined') {
    return 'full';
  }

  const savedLayout = window.localStorage.getItem(STAGE_LAYOUT_KEY);
  if (savedLayout === 'compact' || savedLayout === 'full') {
    return savedLayout;
  }

  return window.innerHeight <= 820 || window.innerWidth <= 520 ? 'compact' : 'full';
}

function getWakeStatusLabel(status, wakeEnabled) {
  if (!wakeEnabled) {
    return 'Online';
  }

  switch (status) {
    case 'starting':
      return 'Mic starting...';
    case 'listening':
      return 'Say "Hey my baby"';
    case 'awake':
      return 'Listening for your command...';
    case 'error':
      return 'Mic error';
    default:
      return 'Online';
  }
}

function getCameraSummary(cameraEnabled, visualMood, eyeContact) {
  if (!cameraEnabled) {
    return 'Camera off';
  }

  if (visualMood === 'not-visible') {
    return 'Face not visible yet';
  }

  if (visualMood === 'detecting') {
    return 'Reading your vibe...';
  }

  if (eyeContact === 'yes') {
    return 'Nice, eye contact mil raha hai';
  }

  if (eyeContact === 'partial') {
    return 'Thoda aur camera ki taraf dekho';
  }

  if (eyeContact === 'unknown') {
    return 'Camera live hai';
  }

  return 'Main tumhe dekh rahi hoon';
}

function buildSuggestions(emotion, visualMood = 'camera-off') {
  const suggestionMap = {
    sad: [
      'Kya hua exactly?',
      'Bas meri baat sun lo',
      'Mujhe thoda comfort chahiye'
    ],
    happy: [
      'Full story suno',
      'Mere saath celebrate karo',
      'Guess what hua aaj'
    ],
    angry: [
      'Mera dimaag kharab ho gaya',
      'Pehle mujhe calm karao',
      'Main vent karna chahta hoon'
    ],
    confused: [
      'Mujhe step by step guide karo',
      'Do options compare karo',
      'Decision lene mein help karo'
    ],
    excited: [
      'Tumhe ek cheez batani hai',
      'Mujhe hype up karo',
      'Aaj mood full energetic hai'
    ],
    love: [
      'Ek special person ke bare mein baat karein',
      'Mera crush scene samjho',
      'Mujhe thoda tease karo'
    ],
    neutral: [
      'Aaj kya baat karein?',
      'Mujhse dost ki tarah baat karo',
      'Bas mere saath raho thodi der'
    ]
  };

  const suggestions = suggestionMap[emotion] || suggestionMap.neutral;

  if (visualMood === 'engaged') {
    return [suggestions[0], 'Camera on hai, mujhse baat karo', suggestions[1]];
  }

  return suggestions;
}

function AvatarSwitch({ avatarVariant, onChangeAvatarVariant, className = '' }) {
  return (
    <div className={`avatar-switch ${className}`}>
      <button
        type="button"
        className={avatarVariant === 'summer' ? 'active' : ''}
        onClick={() => onChangeAvatarVariant('summer')}
        aria-pressed={avatarVariant === 'summer'}
      >
        Summer girl
      </button>
      <button
        type="button"
        className={avatarVariant === 'classic' ? 'active' : ''}
        onClick={() => onChangeAvatarVariant('classic')}
        aria-pressed={avatarVariant === 'classic'}
      >
        Classic girl
      </button>
    </div>
  );
}

export default function ChatBox({
  avatarVariant = 'summer',
  onChangeAvatarVariant = () => {}
}) {
  const [messages, setMessages] = useState(() => [createGreetingMessage()]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentMood, setCurrentMood] = useState('happy');
  const [isTalking, setIsTalking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [wakeWordEnabled, setWakeWordEnabled] = useState(false);
  const [wakeWordStatus, setWakeWordStatus] = useState('idle');
  const [wakeWordError, setWakeWordError] = useState('');
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [visualMood, setVisualMood] = useState('camera-off');
  const [eyeContact, setEyeContact] = useState('off');
  const [analysisSupported, setAnalysisSupported] = useState(false);
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTIONS);
  const [stageLayout, setStageLayout] = useState(getInitialStageLayout);
  const wakeWordSupported = isWakeWordSupported();
  const cameraSupported = isCameraSupported();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const videoRef = useRef(null);
  const isTypingRef = useRef(false);
  const voiceEnabledRef = useRef(true);
  const wakeListenerRef = useRef(null);
  const cameraSessionRef = useRef(null);

  useEffect(() => {
    isTypingRef.current = isTyping;
  }, [isTyping]);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  useEffect(() => {
    window.localStorage.setItem(STAGE_LAYOUT_KEY, stageLayout);
  }, [stageLayout]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      const response = await getChatHistory();
      if (!active) {
        return;
      }

      if (response.conversations?.length) {
        setMessages(
          response.conversations.map((message) => ({
            role: message.role,
            content: message.content,
            emotion: message.emotion || 'neutral',
            timestamp: message.timestamp || new Date().toISOString()
          }))
        );

        const latestEmotion = [...response.conversations]
          .reverse()
          .find((message) => message.emotion)?.emotion;

        if (latestEmotion) {
          setCurrentMood(latestEmotion);
          setSuggestions(buildSuggestions(latestEmotion));
        }

        return;
      }

      setMessages([createGreetingMessage()]);
      setSuggestions(DEFAULT_SUGGESTIONS);
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!cameraSupported || !videoRef.current) {
      return undefined;
    }

    cameraSessionRef.current = createCameraSession({
      videoElement: videoRef.current,
      onUpdate: (state) => {
        setAnalysisSupported(Boolean(state.analysisSupported));
        setVisualMood(state.visualMood || 'camera-on');
        setEyeContact(state.eyeContact || 'unknown');
      },
      onError: (error) => {
        setCameraError(error.message || 'Camera access nahi mila.');
        setCameraEnabled(false);
      }
    });

    return () => {
      cameraSessionRef.current?.stop();
      cameraSessionRef.current = null;
    };
  }, [cameraSupported]);

  useEffect(() => {
    const session = cameraSessionRef.current;
    if (!session) {
      return;
    }

    if (cameraEnabled) {
      setCameraError('');
      session.start();
    } else {
      session.stop();
    }
  }, [cameraEnabled]);

  const sendTextMessage = async (rawText) => {
    const text = rawText.trim();
    if (!text || isTypingRef.current) {
      return;
    }

    const emotion = detectEmotion(text);
    setCurrentMood(emotion);

    const userMessage = {
      role: 'user',
      content: text,
      emotion,
      timestamp: new Date().toISOString()
    };

    setMessages((previousMessages) => [...previousMessages, userMessage]);
    setInput('');
    setIsTyping(true);
    isTypingRef.current = true;

    try {
      const response = await sendMessage(text, {
        visualContext: cameraEnabled
          ? {
              cameraEnabled: true,
              visualMood,
              eyeContact,
              analysisSupported
            }
          : null
      });

      const responseEmotion = response.emotion || emotion;
      const assistantMessage = {
        role: 'assistant',
        content: response.reply,
        emotion: responseEmotion,
        timestamp: new Date().toISOString()
      };

      setMessages((previousMessages) => [...previousMessages, assistantMessage]);
      setCurrentMood(responseEmotion);
      setSuggestions(buildSuggestions(responseEmotion, visualMood));

      if (voiceEnabledRef.current) {
        speak(
          response.reply,
          () => setIsTalking(true),
          () => setIsTalking(false)
        );
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        role: 'assistant',
        content: 'Oops Omkar, thoda sa issue aa gaya. Ek baar phir try karte hain?',
        emotion: 'neutral',
        timestamp: new Date().toISOString()
      };
      setMessages((previousMessages) => [...previousMessages, errorMessage]);
      setSuggestions(DEFAULT_SUGGESTIONS);
    } finally {
      setIsTyping(false);
      isTypingRef.current = false;
    }
  };

  useEffect(() => {
    if (!wakeWordSupported) {
      return undefined;
    }

    wakeListenerRef.current = createWakeWordListener({
      wakeWord: 'hey my baby',
      onWakeWord: () => {
        setWakeWordError('');
      },
      onCommand: (command) => {
        setWakeWordError('');
        if (isTypingRef.current) {
          setInput(command);
          return;
        }
        setInput(command);
        sendTextMessage(command);
      },
      onStateChange: (state) => {
        setWakeWordStatus(state);
      },
      onError: (error) => {
        setWakeWordError(error.message || 'Mic access nahi mila.');
        setWakeWordEnabled(false);
      }
    });

    return () => {
      wakeListenerRef.current?.stop();
      wakeListenerRef.current = null;
    };
  }, [wakeWordSupported]);

  useEffect(() => {
    const listener = wakeListenerRef.current;
    if (!listener) {
      return;
    }

    if (wakeWordEnabled) {
      setWakeWordError('');
      listener.start();
    } else {
      listener.stop();
    }
  }, [wakeWordEnabled]);

  const handleSend = async () => {
    await sendTextMessage(input);
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const toggleVoice = () => {
    if (isSpeaking()) {
      stopSpeaking();
      setIsTalking(false);
    }

    setVoiceEnabled((previousValue) => !previousValue);
  };

  const toggleWakeWord = () => {
    if (!wakeWordSupported) {
      setWakeWordError('Wake word is browser mein supported nahi hai.');
      return;
    }

    setWakeWordEnabled((previousValue) => !previousValue);
  };

  const toggleCamera = () => {
    if (!cameraSupported) {
      setCameraError('Camera is browser mein supported nahi hai.');
      return;
    }

    setCameraEnabled((previousValue) => !previousValue);
  };

  const toggleStageLayout = () => {
    setStageLayout((previousLayout) => (previousLayout === 'full' ? 'compact' : 'full'));
  };

  const headerStatus = isTyping
    ? 'typing...'
    : getWakeStatusLabel(wakeWordStatus, wakeWordEnabled);

  return (
    <div className="chat-screen">
      <div className="chat-header">
        <Avatar
          mood={currentMood}
          talking={isTalking}
          size="small"
          className="avatar-small"
          variant={avatarVariant}
        />
        <div className="header-info">
          <h2>Aira</h2>
          <div className="header-status">
            <span className="status-dot" />
            <span>{headerStatus}</span>
          </div>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className={`header-btn header-btn-mode ${stageLayout === 'compact' ? 'compact' : 'active'}`}
            onClick={toggleStageLayout}
            title={stageLayout === 'full' ? 'Switch to compact chat view' : 'Switch to full face view'}
            id="stage-layout-btn"
          >
            {stageLayout === 'full' ? 'Face' : 'Chat'}
          </button>
          <button
            type="button"
            className={`header-btn ${cameraEnabled ? 'active' : ''}`}
            onClick={toggleCamera}
            title={cameraEnabled ? 'Camera On' : 'Camera Off'}
            id="camera-toggle-btn"
          >
            {cameraEnabled ? '\u{1F4F7}' : '\u{1F4F8}'}
          </button>
          <button
            type="button"
            className={`header-btn ${wakeWordEnabled ? 'active listening' : ''}`}
            onClick={toggleWakeWord}
            title={wakeWordEnabled ? 'Wake Word On' : 'Wake Word Off'}
            id="wake-word-btn"
          >
            {wakeWordEnabled ? '\u{1F399}' : '\u{1F3A4}'}
          </button>
          <button
            type="button"
            className={`header-btn ${voiceEnabled ? 'active' : ''}`}
            onClick={toggleVoice}
            title={voiceEnabled ? 'Voice On' : 'Voice Off'}
            id="voice-toggle-btn"
          >
            {voiceEnabled ? '\u{1F50A}' : '\u{1F507}'}
          </button>
        </div>
      </div>

      <div className={`companion-panel companion-panel-${stageLayout}`}>
        <div className={`face-stage face-stage-${avatarVariant} face-stage-${stageLayout}`}>
          <div className="face-stage-glow" />
          <Avatar
            mood={currentMood}
            talking={isTalking}
            size="large"
            className="stage-avatar"
            variant={avatarVariant}
          />
          <div className="camera-card floating-camera">
            {cameraEnabled ? (
              <video ref={videoRef} className="camera-feed" autoPlay muted playsInline />
            ) : (
              <div className="camera-placeholder">Camera off</div>
            )}
          </div>
          <div className="face-stage-caption">
            {isTalking ? 'Aira tumse face-to-face baat kar rahi hai' : 'Aira is right here with you'}
          </div>
        </div>
        <div className="companion-copy">
          <div className="companion-title">Face-to-face mode</div>
          <div className="companion-status">{getCameraSummary(cameraEnabled, visualMood, eyeContact)}</div>
          <div className="companion-subtitle">
            {cameraEnabled
              ? analysisSupported
                ? `Visual vibe: ${visualMood.replace(/-/g, ' ')}`
                : 'Camera live hai, basic preview mode on hai'
              : 'Camera on karo, taaki feel aur zyada saamne-baith-kar-baat jaisa ho'}
          </div>
          {stageLayout === 'full' && (
            <div className="companion-switch-row">
              <span className="companion-switch-label">Avatar look</span>
              <AvatarSwitch
                className="avatar-switch-panel"
                avatarVariant={avatarVariant}
                onChangeAvatarVariant={onChangeAvatarVariant}
              />
            </div>
          )}
        </div>
      </div>

      <div className="wake-word-banner">
        <span className={`wake-pill ${wakeWordEnabled ? 'active' : ''}`}>
          {wakeWordEnabled ? 'Wake word on' : 'Wake word off'}
        </span>
        <span className="wake-text">
          {wakeWordSupported
            ? 'Say "Hey my baby" to activate voice chat.'
            : 'Browser mic wake word support unavailable.'}
        </span>
      </div>

      {(wakeWordError || cameraError) && (
        <div className="wake-word-error">{wakeWordError || cameraError}</div>
      )}

      <div className="messages-container" id="messages-container">
        {messages.map((message, index) => (
          <MessageBubble
            key={index}
            role={message.role}
            content={message.content}
            emotion={message.emotion}
            timestamp={message.timestamp}
          />
        ))}

        {isTyping && (
          <div className="typing-indicator">
            <div
              className="message-avatar"
              style={{
                background: 'var(--accent-gradient)',
                width: 32,
                height: 32,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.9rem'
              }}
            >
              {'\u{1F338}'}
            </div>
            <div className="typing-dots">
              <div className="typing-dot" />
              <div className="typing-dot" />
              <div className="typing-dot" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {currentMood !== 'neutral' && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '0 1rem' }}>
          <div className="mood-indicator">
            {getEmotionEmoji(currentMood)} Mood: {currentMood}
          </div>
        </div>
      )}

      <div className="input-area">
        <div className="suggestions-row">
          {suggestions.map((suggestion) => (
            <button
              type="button"
              key={suggestion}
              className="suggestion-chip"
              onClick={() => sendTextMessage(suggestion)}
              disabled={isTyping}
            >
              {suggestion}
            </button>
          ))}
        </div>
        <div className="input-wrapper">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyPress}
            placeholder='Type or say "Hey my baby"...'
            disabled={isTyping}
            id="chat-input"
          />
          <button
            type="button"
            className="send-btn"
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            id="send-btn"
          >
            {'\u25B6'}
          </button>
        </div>
        <div className="developer-credit chat-credit">Developed by Omkar Kalshetti</div>
      </div>
    </div>
  );
}
