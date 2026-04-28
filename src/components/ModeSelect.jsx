 import React from 'react';
import './ModeSelect.css';

const MODES = [
  { label: '4 Players vs Player', mode: 'pvp', num: 4, icon: '👥' },
  { label: '2 Players vs Player', mode: 'pvp', num: 2, icon: '🤝' },
  { label: 'vs AI  (4 players)',  mode: 'ai',  num: 4, icon: '🤖' },
  { label: 'vs AI  (2 players)',  mode: 'ai',  num: 2, icon: '🤖' },
];

function ModeSelect({ onStart }) {
  return (
    <div className="mode-select">
      <div className="mode-select__logo">♟</div>
      <h1 className="mode-select__title">LUDO</h1>
      <p className="mode-select__sub">Choose a game mode</p>
      <div className="mode-select__grid">
        {MODES.map((m, i) => (
          <button
            key={i}
            className="mode-card"
            onClick={() => onStart(m.mode, m.num)}
          >
            <span className="mode-card__icon">{m.icon}</span>
            <span className="mode-card__label">{m.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default ModeSelect;
