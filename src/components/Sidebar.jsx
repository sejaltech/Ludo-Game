import React from 'react';
import DiceFace from './DiceFace.jsx';
import PlayerCard from './PlayerCard.jsx';
import { PLAYER_NAMES, COLOR_HEX, CENTER_STEP } from '../logic/constants';
import './Sidebar.css';

function Sidebar({
  colors,
  tokens,
  currentColor,
  diceVal,
  rolling,
  rolled,
  statusMsg,
  aiMode,
  canRoll,
  onRoll,
  onRestart,
  onChangeMode,
}) {
  return (
    <div className="sidebar">
      {/* Player cards */}
      {colors.map((color) => (
        <PlayerCard
          key={color}
          color={color}
          tokens={tokens[color]}
          isActive={color === currentColor}
          isAI={aiMode && color !== 'red'}
        />
      ))}

      {/* Dice + controls */}
      <div className="sidebar__dice-panel">
        <div className="dice-display">
          {diceVal ? (
            <DiceFace value={diceVal} rolling={rolling} />
          ) : (
            <div className="dice-empty">?</div>
          )}
        </div>

        <div className="sidebar__status">{statusMsg}</div>

        <button
          className="btn btn--primary"
          disabled={!canRoll}
          onClick={onRoll}
        >
          {rolling ? 'Rolling…' : '🎲 Roll Dice'}
        </button>

        <button className="btn btn--secondary" onClick={onRestart}>
          Restart Game
        </button>

        <button className="btn btn--ghost" onClick={onChangeMode}>
          Change Mode
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
