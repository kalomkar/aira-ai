import React from 'react';

export default function MessageBubble({ role, content, emotion, timestamp }) {
  const time = timestamp
    ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`message ${role}`}>
      <div className="message-avatar">
        {role === 'assistant' ? '🌸' : '🧑'}
      </div>
      <div>
        <div className="message-content">
          {content}
        </div>
        <div className="message-time">{time}</div>
      </div>
    </div>
  );
}
