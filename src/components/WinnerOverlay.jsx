import React from 'react';
import { COLOR_HEX, PLAYER_NAMES } from '../logic/constants';
import './WinnerOverlay.css';

function WinnerOverlay({ winner, onPlayAgain, onChangeMode }) {
  return (
    <div className="winner-overlay">
      <div className="winner-box" style={{ borderColor: COLOR_HEX[winner] }}>
        <div className="winner-trophy">🏆</div>
        <h2 className="winner-title" style={{ color: COLOR_HEX[winner] }}>
          {PLAYER_NAMES[winner]} Wins!
        </h2>
        <p className="winner-subtitle">All 4 tokens reached the center!</p>
        <div className="winner-actions">
          <button className="btn btn--primary" onClick={onPlayAgain}>
            Play Again
          </button>
          <button className="btn btn--ghost" onClick={onChangeMode}>
            Change Mode
          </button>
        </div>
      </div>
    </div>
  );
}

export default WinnerOverlay;
