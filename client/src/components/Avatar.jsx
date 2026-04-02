import React, { useId } from 'react';

function buildIds(prefix, names) {
  return names.reduce((accumulator, name) => {
    accumulator[name] = `${prefix}-${name}`;
    return accumulator;
  }, {});
}

function ClassicAvatarArt({ ids, mood, talking }) {
  const mouth = (() => {
    if (mood === 'sad') {
      return (
        <path
          className="avatar-mouth-path"
          d="M 58 92 Q 70 86 82 92"
          stroke="#d06060"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      );
    }

    if (mood === 'happy' || mood === 'excited') {
      return (
        <>
          <path
            className="avatar-mouth-path"
            d="M 56 88 Q 70 100 84 88"
            stroke="#d06060"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
          <path d="M 58 89 Q 70 98 82 89" fill="#c05050" opacity="0.3" />
        </>
      );
    }

    return (
      <path
        className="avatar-mouth-path"
        d="M 60 90 Q 70 96 80 90"
        stroke="#d06060"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    );
  })();

  return (
    <svg className="avatar-svg" viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id={ids.skin} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffe0d0" />
          <stop offset="100%" stopColor="#ffd0c0" />
        </linearGradient>
        <linearGradient id={ids.hair} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2a1a3e" />
          <stop offset="100%" stopColor="#4a2a6e" />
        </linearGradient>
        <linearGradient id={ids.blush} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffb4b4" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ff9090" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      <circle cx="70" cy="70" r="68" fill="#1a1030" />

      <g className="avatar-hair">
        <ellipse cx="70" cy="52" rx="52" ry="42" fill={`url(#${ids.hair})`} />
        <path d="M 22 55 Q 15 75 20 100 Q 22 85 28 70 Z" fill={`url(#${ids.hair})`} opacity="0.9" />
        <path d="M 118 55 Q 125 75 120 100 Q 118 85 112 70 Z" fill={`url(#${ids.hair})`} opacity="0.9" />
      </g>

      <g className="avatar-face">
        <ellipse cx="70" cy="72" rx="38" ry="40" fill={`url(#${ids.skin})`} />

        <ellipse className="avatar-blush" cx="48" cy="82" rx="10" ry="6" fill={`url(#${ids.blush})`} />
        <ellipse className="avatar-blush" cx="92" cy="82" rx="10" ry="6" fill={`url(#${ids.blush})`} />

        <g className="avatar-eye avatar-eye-left">
          <ellipse cx="55" cy="70" rx="7" ry="8" fill="#2a1a3e" />
          <ellipse cx="55" cy="70" rx="5" ry="6" fill="#1a0a2e" />
          <circle cx="53" cy="68" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="57" cy="72" r="1.2" fill="#ffffff" opacity="0.5" />
        </g>
        <g className="avatar-eye avatar-eye-right">
          <ellipse cx="85" cy="70" rx="7" ry="8" fill="#2a1a3e" />
          <ellipse cx="85" cy="70" rx="5" ry="6" fill="#1a0a2e" />
          <circle cx="83" cy="68" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="87" cy="72" r="1.2" fill="#ffffff" opacity="0.5" />
        </g>

        <path d="M 46 60 Q 55 56 62 59" stroke="#3a2a4e" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M 78 59 Q 85 56 94 60" stroke="#3a2a4e" strokeWidth="1.8" fill="none" strokeLinecap="round" />

        <path d="M 68 78 Q 70 81 72 78" stroke="#e0b0a0" strokeWidth="1.2" fill="none" strokeLinecap="round" />

        <g className={`avatar-mouth ${talking ? 'talking' : ''}`}>
          {mouth}
        </g>
      </g>

      <g className="avatar-hair">
        <path d="M 30 48 Q 40 30 55 35 Q 48 42 42 52 Z" fill={`url(#${ids.hair})`} />
        <path d="M 50 32 Q 65 22 80 28 Q 72 35 62 40 Z" fill={`url(#${ids.hair})`} />
        <path d="M 75 27 Q 90 22 105 35 Q 95 32 88 42 Z" fill={`url(#${ids.hair})`} />
        <path d="M 100 38 Q 110 30 115 50 Q 108 42 100 45 Z" fill={`url(#${ids.hair})`} />
      </g>

      <g className="avatar-sparkles" opacity="0.7">
        <circle cx="108" cy="42" r="2" fill="#b44aff" />
        <circle cx="30" cy="50" r="1.5" fill="#ff6baa" />
      </g>
    </svg>
  );
}

function SummerAvatarArt({ ids, mood, talking }) {
  const mouth = (() => {
    if (mood === 'sad') {
      return (
        <path
          className="avatar-mouth-path"
          d="M 80 143 Q 90 136 100 143"
          stroke="#df6f7d"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      );
    }

    if (mood === 'happy' || mood === 'excited') {
      return (
        <>
          <path
            className="avatar-mouth-path"
            d="M 78 140 Q 90 152 102 140"
            stroke="#d86879"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <path d="M 80 141 Q 90 149 100 141" fill="#ffc2c8" opacity="0.45" />
        </>
      );
    }

    return (
      <path
        className="avatar-mouth-path"
        d="M 81 141 Q 90 147 99 141"
        stroke="#d86879"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    );
  })();

  return (
    <svg
      className="avatar-svg avatar-svg-summer"
      viewBox="0 0 180 220"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={ids.sky} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7db2eb" />
          <stop offset="55%" stopColor="#b7d7ff" />
          <stop offset="100%" stopColor="#f8f0e7" />
        </linearGradient>
        <linearGradient id={ids.skin} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff1e8" />
          <stop offset="100%" stopColor="#ffd8c8" />
        </linearGradient>
        <linearGradient id={ids.hair} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#43211a" />
          <stop offset="100%" stopColor="#6d3a2d" />
        </linearGradient>
        <linearGradient id={ids.hairLight} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#855244" />
          <stop offset="100%" stopColor="#4b261d" />
        </linearGradient>
        <linearGradient id={ids.hat} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff8ea" />
          <stop offset="100%" stopColor="#d8b083" />
        </linearGradient>
        <linearGradient id={ids.hatShadow} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c9976b" />
          <stop offset="100%" stopColor="#a4744f" />
        </linearGradient>
        <linearGradient id={ids.ribbon} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#35517f" />
          <stop offset="100%" stopColor="#6b89b6" />
        </linearGradient>
        <linearGradient id={ids.iris} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6dc3ff" />
          <stop offset="50%" stopColor="#7f76ff" />
          <stop offset="100%" stopColor="#b76bff" />
        </linearGradient>
        <linearGradient id={ids.dress} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#efe3f7" />
        </linearGradient>
        <linearGradient id={ids.sunflower} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffe65c" />
          <stop offset="100%" stopColor="#f9b61d" />
        </linearGradient>
        <linearGradient id={ids.leaf} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#88c46d" />
          <stop offset="100%" stopColor="#4f9252" />
        </linearGradient>
        <radialGradient id={ids.blush} cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#ffb7c3" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#ffb7c3" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="180" height="220" rx="34" fill={`url(#${ids.sky})`} />
      <path
        d="M 0 166 C 35 148 58 154 82 170 C 108 188 132 192 180 162 L 180 220 L 0 220 Z"
        fill="rgba(255,255,255,0.55)"
      />

      <g className="avatar-clouds" opacity="0.68">
        <ellipse cx="44" cy="36" rx="22" ry="11" fill="#ffffff" />
        <ellipse cx="62" cy="33" rx="18" ry="10" fill="#ffffff" />
        <ellipse cx="137" cy="31" rx="22" ry="11" fill="#ffffff" />
        <ellipse cx="119" cy="35" rx="18" ry="10" fill="#ffffff" />
      </g>

      <g className="avatar-hat" transform="rotate(-7 90 58)">
        <ellipse cx="98" cy="54" rx="65" ry="21" fill={`url(#${ids.hat})`} />
        <path
          d="M 49 53 C 64 34 93 25 128 35 C 142 39 151 48 152 61 C 121 74 84 76 53 63 Z"
          fill={`url(#${ids.hat})`}
        />
        <path
          d="M 55 54 C 83 61 118 60 147 50"
          stroke={`url(#${ids.hatShadow})`}
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.35"
        />
        <path d="M 74 44 C 94 46 112 46 131 42" stroke={`url(#${ids.ribbon})`} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M 74 51 C 95 53 114 53 132 48" stroke={`url(#${ids.ribbon})`} strokeWidth="4.5" strokeLinecap="round" />
      </g>

      <g className="avatar-flower" transform="translate(0 2)">
        <path d="M 42 48 C 30 46 24 40 20 31 C 31 31 39 35 45 42 Z" fill={`url(#${ids.leaf})`} />
        <path d="M 53 39 C 64 28 74 27 84 31 C 76 37 68 42 58 44 Z" fill={`url(#${ids.leaf})`} />
        <g transform="translate(48 44)">
          <ellipse cx="0" cy="-11" rx="6" ry="14" fill={`url(#${ids.sunflower})`} />
          <ellipse cx="10" cy="-7" rx="6" ry="14" fill={`url(#${ids.sunflower})`} transform="rotate(28 10 -7)" />
          <ellipse cx="15" cy="4" rx="6" ry="14" fill={`url(#${ids.sunflower})`} transform="rotate(62 15 4)" />
          <ellipse cx="11" cy="16" rx="6" ry="14" fill={`url(#${ids.sunflower})`} transform="rotate(100 11 16)" />
          <ellipse cx="0" cy="20" rx="6" ry="14" fill={`url(#${ids.sunflower})`} transform="rotate(180 0 20)" />
          <ellipse cx="-11" cy="16" rx="6" ry="14" fill={`url(#${ids.sunflower})`} transform="rotate(254 -11 16)" />
          <ellipse cx="-15" cy="4" rx="6" ry="14" fill={`url(#${ids.sunflower})`} transform="rotate(298 -15 4)" />
          <ellipse cx="-10" cy="-7" rx="6" ry="14" fill={`url(#${ids.sunflower})`} transform="rotate(330 -10 -7)" />
          <circle cx="0" cy="4" r="11" fill="#7f4b1c" />
          <circle cx="0" cy="4" r="7" fill="#623611" />
        </g>
      </g>

      <g className="avatar-hair">
        <path
          d="M 49 93 C 32 110 26 153 35 194 C 41 218 54 219 61 208 C 57 180 57 151 61 118 Z"
          fill={`url(#${ids.hair})`}
        />
        <path
          d="M 132 93 C 147 113 154 154 145 196 C 141 216 129 219 122 209 C 126 177 124 148 118 118 Z"
          fill={`url(#${ids.hair})`}
        />
      </g>

      <g className="avatar-face">
        <path d="M 62 155 C 58 170 56 179 48 195 C 60 188 72 184 83 184 L 83 154 Z" fill={`url(#${ids.skin})`} />
        <path d="M 118 155 C 122 170 124 179 132 195 C 120 188 108 184 97 184 L 97 154 Z" fill={`url(#${ids.skin})`} />

        <path
          d="M 42 198 C 57 180 70 173 90 173 C 110 173 124 180 138 198 L 128 220 L 52 220 Z"
          fill={`url(#${ids.dress})`}
        />
        <path
          d="M 56 184 C 61 174 69 170 90 170 C 111 170 119 174 124 184"
          stroke="#e4d4f3"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M 63 184 Q 90 199 117 184"
          stroke="#efe3f7"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          opacity="0.7"
        />

        <path
          d="M 71 153 C 79 165 101 165 109 153 L 109 165 C 102 173 78 173 71 165 Z"
          fill={`url(#${ids.skin})`}
        />
        <ellipse cx="90" cy="113" rx="40" ry="48" fill={`url(#${ids.skin})`} />

        <ellipse className="avatar-blush" cx="63" cy="129" rx="17" ry="12" fill={`url(#${ids.blush})`} />
        <ellipse className="avatar-blush" cx="118" cy="129" rx="17" ry="12" fill={`url(#${ids.blush})`} />

        <path d="M 67 98 Q 77 92 86 96" stroke="#6c4435" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M 96 96 Q 106 92 116 98" stroke="#6c4435" strokeWidth="3" fill="none" strokeLinecap="round" />

        <g className="avatar-eye avatar-eye-left">
          <ellipse cx="74" cy="113" rx="14" ry="18" fill="#ffffff" />
          <ellipse cx="74" cy="114" rx="11" ry="15" fill={`url(#${ids.iris})`} />
          <ellipse cx="74" cy="117" rx="7" ry="9" fill="#1f213d" />
          <circle cx="70" cy="107" r="4.5" fill="#ffffff" opacity="0.9" />
          <circle cx="79" cy="118" r="2.3" fill="#ffffff" opacity="0.7" />
        </g>
        <g className="avatar-eye avatar-eye-right">
          <ellipse cx="107" cy="113" rx="14" ry="18" fill="#ffffff" />
          <ellipse cx="107" cy="114" rx="11" ry="15" fill={`url(#${ids.iris})`} />
          <ellipse cx="107" cy="117" rx="7" ry="9" fill="#1f213d" />
          <circle cx="103" cy="107" r="4.5" fill="#ffffff" opacity="0.9" />
          <circle cx="112" cy="118" r="2.3" fill="#ffffff" opacity="0.7" />
        </g>

        <path d="M 60 106 Q 74 98 88 106" stroke="#4d2e29" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <path d="M 94 106 Q 108 98 122 106" stroke="#4d2e29" strokeWidth="2.8" fill="none" strokeLinecap="round" />

        <path d="M 88 126 Q 90 130 92 126" stroke="#e1a49b" strokeWidth="2" fill="none" strokeLinecap="round" />

        <g className={`avatar-mouth ${talking ? 'talking' : ''}`}>
          {mouth}
        </g>
      </g>

      <g className="avatar-hair">
        <path
          d="M 50 96 C 54 72 70 58 91 58 C 113 58 129 72 132 96 C 123 89 114 85 104 84 C 94 82 84 82 74 84 C 64 86 56 91 50 96 Z"
          fill={`url(#${ids.hairLight})`}
        />
        <path d="M 55 82 C 62 63 76 53 91 53 C 104 53 117 60 124 77 C 114 72 103 70 91 70 C 79 70 67 73 55 82 Z" fill={`url(#${ids.hair})`} />
        <path d="M 62 74 C 67 62 76 58 83 60 C 79 69 74 78 67 90 Z" fill={`url(#${ids.hair})`} />
        <path d="M 81 58 C 87 51 97 51 105 57 C 99 62 91 68 84 76 Z" fill={`url(#${ids.hair})`} />
        <path d="M 101 61 C 110 58 118 64 123 74 C 116 74 109 79 102 89 Z" fill={`url(#${ids.hair})`} />
        <path d="M 59 97 C 58 133 60 170 66 214" stroke={`url(#${ids.hair})`} strokeWidth="9" strokeLinecap="round" />
        <path d="M 121 97 C 123 133 120 171 114 214" stroke={`url(#${ids.hair})`} strokeWidth="9" strokeLinecap="round" />
      </g>

      <g className="avatar-sparkles" opacity="0.75">
        <circle cx="146" cy="76" r="2.5" fill="#ffffff" />
        <circle cx="34" cy="94" r="2.2" fill="#ffffff" />
        <circle cx="137" cy="98" r="1.4" fill="#7f76ff" />
      </g>
    </svg>
  );
}

export default function Avatar({
  mood = 'neutral',
  talking = false,
  size = 'large',
  className = '',
  variant = 'summer'
}) {
  const sizeClass = size === 'small' ? 'avatar-small' : 'avatar-large';
  const moodClass = `mood-${mood}`;
  const normalizedVariant = variant === 'classic' ? 'classic' : 'summer';
  const idPrefix = useId().replace(/:/g, '');
  const ids = buildIds(idPrefix, [
    'skin',
    'hair',
    'blush',
    'sky',
    'hairLight',
    'hat',
    'hatShadow',
    'ribbon',
    'iris',
    'dress',
    'sunflower',
    'leaf'
  ]);

  return (
    <div className={`avatar-container ${sizeClass} ${className} avatar-variant-${normalizedVariant}`}>
      {size === 'large' && <div className="avatar-glow" />}
      <div className={`avatar-body ${moodClass} avatar-frame-${normalizedVariant}`}>
        <div className="avatar-figure">
          {normalizedVariant === 'classic' ? (
            <ClassicAvatarArt ids={ids} mood={mood} talking={talking} />
          ) : (
            <SummerAvatarArt ids={ids} mood={mood} talking={talking} />
          )}
        </div>
      </div>
    </div>
  );
}
