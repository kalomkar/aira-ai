import React, { useEffect, useState } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import ChatBox from './components/ChatBox';
import './index.css';

const AVATAR_VARIANT_KEY = 'aira-avatar-variant';

function getStoredAvatarVariant() {
  if (typeof window === 'undefined') {
    return 'summer';
  }

  const savedVariant = window.localStorage.getItem(AVATAR_VARIANT_KEY);
  return savedVariant === 'classic' ? 'classic' : 'summer';
}

function App() {
  const [showChat, setShowChat] = useState(false);
  const [avatarVariant, setAvatarVariant] = useState(getStoredAvatarVariant);

  useEffect(() => {
    window.localStorage.setItem(AVATAR_VARIANT_KEY, avatarVariant);
  }, [avatarVariant]);

  return (
    <div className="app-container">
      {!showChat ? (
        <WelcomeScreen
          onEnter={() => setShowChat(true)}
          avatarVariant={avatarVariant}
          onChangeAvatarVariant={setAvatarVariant}
        />
      ) : (
        <ChatBox avatarVariant={avatarVariant} onChangeAvatarVariant={setAvatarVariant} />
      )}
    </div>
  );
}

export default App;
