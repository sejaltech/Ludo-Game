import React, { useState, useEffect, useRef, useCallback } from 'react';
import Board from './components/Board.jsx';
import Sidebar from './components/Sidebar.jsx';
import ModeSelect from './components/ModeSelect.jsx';
import WinnerOverlay from './components/WinnerOverlay.jsx';
import {
  initTokens,
  getSelectableTokens,
  moveToken,
  checkWin,
  aiPickToken,
} from './logic/gameLogic';
import { PLAYER_COLORS, PLAYER_NAMES, CENTER_STEP } from './logic/constants.js';
import './App.css';

// ── INITIAL GAME STATE ──
function createGame(mode, numPlayers) {
  const colors = PLAYER_COLORS.slice(0, numPlayers);
  return {
    colors,
    tokens: initTokens(colors),
    turnIdx: 0,
    dice: null,
    rolling: false,
    rolled: false,
    selectables: [],
    winner: null,
    aiMode: mode === 'ai',
  };
}

function App() {
  const [gameState, setGameState] = useState(null); // null = show mode select
  const [mode, setMode]           = useState('pvp');
  const [numPlayers, setNumPlayers] = useState(4);
  const [statusMsg, setStatusMsg] = useState('');
  const aiTimer = useRef(null);

  // ── HELPERS ──
  const currentColor = (gs) => gs.colors[gs.turnIdx % gs.colors.length];

  const nextTurn = useCallback((gs) => ({
    ...gs,
    turnIdx: (gs.turnIdx + 1) % gs.colors.length,
    rolled: false,
    dice: null,
    selectables: [],
  }), []);

  // ── ROLL DICE ──
  const doRoll = useCallback((gs) => {
    if (gs.rolled || gs.winner) return gs;

    const d = Math.floor(Math.random() * 6) + 1;
    const color = currentColor(gs);
    const sels = getSelectableTokens(gs.tokens, color, d);

    if (sels.length === 0) {
      setStatusMsg(`${PLAYER_NAMES[color]} rolled ${d} — no moves, skip turn`);
      return nextTurn({ ...gs, dice: d, rolled: true });
    }

    setStatusMsg(`${PLAYER_NAMES[color]} rolled ${d} — pick a token`);
    return { ...gs, dice: d, rolled: true, selectables: sels };
  }, [nextTurn]);

  // ── APPLY MOVE ──
  const doMove = useCallback((gs, color, tokenId) => {
    const newTokens = moveToken(gs.tokens, color, tokenId, gs.dice, gs.colors);

    if (checkWin(newTokens, color)) {
      setStatusMsg(`🎉 ${PLAYER_NAMES[color]} wins!`);
      return { ...gs, tokens: newTokens, winner: color, selectables: [] };
    }

    if (gs.dice === 6) {
      setStatusMsg(`${PLAYER_NAMES[color]} rolled 6 — another turn!`);
      return { ...gs, tokens: newTokens, rolled: false, dice: null, selectables: [] };
    }

    const nextColor = gs.colors[(gs.turnIdx + 1) % gs.colors.length];
    setStatusMsg(`${PLAYER_NAMES[nextColor]}'s turn — Roll the dice`);
    return nextTurn({ ...gs, tokens: newTokens });
  }, [nextTurn]);

  // ── HANDLERS (human) ──
  const handleRoll = () => {
    setGameState((gs) => doRoll(gs));
  };

  const handleSelectToken = (color, tokenId) => {
    setGameState((gs) => {
      if (!gs.selectables.some((s) => s.color === color && s.id === tokenId)) return gs;
      return doMove(gs, color, tokenId);
    });
  };

  // ── START / RESTART ──
  const startGame = useCallback((m, n) => {
    setMode(m);
    setNumPlayers(n);
    const gs = createGame(m, n);
    setGameState(gs);
    setStatusMsg(`${PLAYER_NAMES[gs.colors[0]]}'s turn — Roll the dice`);
  }, []);

  // ── AI LOGIC ──
  useEffect(() => {
    if (!gameState || !gameState.aiMode || gameState.winner) return;

    const color = currentColor(gameState);
    const isAI = color !== 'red'; // Red = human
    if (!isAI) return;

    if (!gameState.rolled) {
      // AI auto-rolls after short delay
      aiTimer.current = setTimeout(() => {
        setGameState((gs) => {
          if (!gs || currentColor(gs) !== color) return gs;
          return doRoll(gs);
        });
      }, 750);
    } else if (gameState.selectables.length > 0) {
      // AI picks best token
      aiTimer.current = setTimeout(() => {
        setGameState((gs) => {
          if (!gs || currentColor(gs) !== color || gs.selectables.length === 0) return gs;
          const pick = aiPickToken(gs.selectables, gs.tokens, color, gs.colors);
          if (!pick) return gs;
          return doMove(gs, color, pick.id);
        });
      }, 900);
    }

    return () => clearTimeout(aiTimer.current);
  }, [gameState, doRoll, doMove]);

  // ── MODE SELECT SCREEN ──
  if (!gameState) {
    return (
      <div className="app">
        <ModeSelect onStart={startGame} />
      </div>
    );
  }

  const color   = currentColor(gameState);
  const isHuman = !gameState.aiMode || color === 'red';
  const canRoll = !gameState.rolled && !gameState.winner && isHuman;

  return (
    <div className="app">
      <h1 className="app__title">LUDO</h1>

      <div className="game-area">
        <Board
          tokens={gameState.tokens}
          colors={gameState.colors}
          selectableTokens={gameState.selectables}
          onSelectToken={handleSelectToken}
        />

        <Sidebar
          colors={gameState.colors}
          tokens={gameState.tokens}
          currentColor={color}
          diceVal={gameState.dice}
          rolling={gameState.rolling}
          rolled={gameState.rolled}
          statusMsg={statusMsg}
          aiMode={gameState.aiMode}
          canRoll={canRoll}
          onRoll={handleRoll}
          onRestart={() => startGame(mode, numPlayers)}
          onChangeMode={() => setGameState(null)}
        />
      </div>

      {gameState.winner && (
        <WinnerOverlay
          winner={gameState.winner}
          onPlayAgain={() => startGame(mode, numPlayers)}
          onChangeMode={() => setGameState(null)}
        />
      )}
    </div>
  );
}

export default App;
