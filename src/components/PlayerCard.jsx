import React from 'react';
import { COLOR_HEX, PLAYER_NAMES, CENTER_STEP } from '../logic/constants';
import './PlayerCard.css';

function PlayerCard({ color, tokens, isActive, isAI }) {
  const atHome   = tokens.filter((t) => t.step < 0).length;
  const onBoard  = tokens.filter((t) => t.step >= 0 && t.step < CENTER_STEP).length;
  const finished = tokens.filter((t) => t.step === CENTER_STEP).length;

  return (
    <div
      className={`player-card ${isActive ? 'player-card--active' : ''}`}
      style={{ borderColor: isActive ? COLOR_HEX[color] : 'transparent' }}
    >
      <div className="player-card__name" style={{ color: COLOR_HEX[color] }}>
        {PLAYER_NAMES[color]}{isAI ? ' 🤖' : ''}
      </div>
      <div className="player-card__tokens">
        {tokens.map((tok) => (
          <div
            key={tok.id}
            className={`mini-token ${tok.step === CENTER_STEP ? 'mini-token--done' : ''}`}
            style={{ background: COLOR_HEX[color] }}
          />
        ))}
      </div>
      <div className="player-card__stats">
        <span>🏠 {atHome}</span>
        <span>🎯 {onBoard}</span>
        <span>✅ {finished}</span>
      </div>
    </div>
  );
}

export default PlayerCard;
