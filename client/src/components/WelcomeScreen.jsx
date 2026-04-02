import React from 'react';
import Avatar from './Avatar';

function AvatarSwitch({ avatarVariant, onChangeAvatarVariant, className = '' }) {
  const handleSelect = (event, variant) => {
    event.stopPropagation();
    onChangeAvatarVariant(variant);
  };

  return (
    <div className={`avatar-switch ${className}`}>
      <button
        type="button"
        className={avatarVariant === 'summer' ? 'active' : ''}
        onClick={(event) => handleSelect(event, 'summer')}
        aria-pressed={avatarVariant === 'summer'}
      >
        Summer girl
      </button>
      <button
        type="button"
        className={avatarVariant === 'classic' ? 'active' : ''}
        onClick={(event) => handleSelect(event, 'classic')}
        aria-pressed={avatarVariant === 'classic'}
      >
        Classic girl
      </button>
    </div>
  );
}

export default function WelcomeScreen({
  onEnter,
  avatarVariant = 'summer',
  onChangeAvatarVariant = () => {}
}) {
  return (
    <div className="welcome-screen" onClick={onEnter}>
      <div className="welcome-particles">
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
      </div>

      <div className="avatar-wrapper">
        <Avatar mood="happy" size="large" variant={avatarVariant} />
      </div>

      <div className="welcome-greeting">
        <h1>{"Heyy! finally mil hi gaye \u{1F604}"}</h1>
        <p>Itne din baad... batao na kya chal raha hai tumhari life me?</p>
      </div>

      <AvatarSwitch
        className="welcome-avatar-switch"
        avatarVariant={avatarVariant}
        onChangeAvatarVariant={onChangeAvatarVariant}
      />

      <div className="welcome-credit">Developed by Omkar Kalshetti</div>

      <div className="welcome-hint">Tap anywhere to start talking</div>
    </div>
  );
}
