import React from 'react';
import { PATHS, HOME_SLOTS, COLOR_HEX, SAFE_CELLS } from '../logic/constants';
import './Board.css';

// ── CELL CLASS BUILDER ──
function getCellClass(r, c) {
  // Quadrant home zones
  if (r <= 5 && c <= 5) return 'cell cell--home-r';
  if (r <= 5 && c >= 9) return 'cell cell--home-b';
  if (r >= 9 && c >= 9) return 'cell cell--home-g';
  if (r >= 9 && c <= 5) return 'cell cell--home-y';

  // Center 3×3 region
  if (r >= 6 && r <= 8 && c >= 6 && c <= 8) {
    if (r === 7 && c === 7) return 'cell cell--center';
    if (r === 6 && c === 6) return 'cell cell--tri-r';
    if (r === 6 && c === 8) return 'cell cell--tri-b';
    if (r === 8 && c === 8) return 'cell cell--tri-g';
    if (r === 8 && c === 6) return 'cell cell--tri-y';
    if (r === 6 && c === 7) return 'cell cell--path-b';
    if (r === 7 && c === 8) return 'cell cell--path-g';
    if (r === 8 && c === 7) return 'cell cell--path-y';
    if (r === 7 && c === 6) return 'cell cell--path-r';
    return 'cell cell--center';
  }

  // Colored home columns
  if (c === 7 && r >= 1 && r <= 5)  return 'cell cell--path-b';
  if (r === 7 && c >= 1 && c <= 5)  return 'cell cell--path-r';
  if (c === 7 && r >= 9 && r <= 13) return 'cell cell--path-y';
  if (r === 7 && c >= 9 && c <= 13) return 'cell cell--path-g';

  // Safe star cells
  if (SAFE_CELLS.has(`${r},${c}`)) return 'cell cell--safe';

  return 'cell';
}

// ── BOARD COMPONENT ──
function Board({ tokens, colors, selectableTokens, onSelectToken }) {
  // Build 15×15 grid
  const cells = [];
  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      cells.push(
        <div key={`${r}-${c}`} className={getCellClass(r, c)} />,
      );
    }
  }

  // Collect on-board tokens grouped by cell position
  const onBoardGroups = {};
  colors.forEach((color) => {
    const path = PATHS[color];
    tokens[color].forEach((tok) => {
      if (tok.step < 0) return;
      const [tr, tc] = path[Math.min(tok.step, 55)];
      const key = `${tr},${tc}`;
      if (!onBoardGroups[key]) onBoardGroups[key] = [];
      const canSelect = selectableTokens.some((s) => s.color === color && s.id === tok.id);
      onBoardGroups[key].push({ color, tok, canSelect });
    });
  });

  // Collect home tokens
  const homeTokensList = [];
  colors.forEach((color) => {
    tokens[color].forEach((tok) => {
      if (tok.step >= 0) return;
      const [hr, hc] = HOME_SLOTS[color][tok.id];
      const canSelect = selectableTokens.some((s) => s.color === color && s.id === tok.id);
      homeTokensList.push({ color, tok, r: hr, c: hc, canSelect });
    });
  });

  // Calculate absolute token position (percentage-based)
  const cellPct = 100 / 15;
  const offsets = [[30, 30], [55, 30], [30, 55], [55, 55]]; // multi-token offsets

  return (
    <div className="board-wrapper">
      <div className="board">
        {/* Grid cells */}
        {cells}

        {/* On-board tokens */}
        {Object.entries(onBoardGroups).map(([key, items]) => {
          const [r, c] = key.split(',').map(Number);
          const n = items.length;
          return items.map(({ color, tok, canSelect }, idx) => {
            const [ox, oy] = n > 1 ? offsets[idx] : [50, 50];
            const left = `calc(${c * cellPct + (ox / 100) * cellPct}% - 8px)`;
            const top  = `calc(${r * cellPct + (oy / 100) * cellPct}% - 8px)`;
            return (
              <div
                key={`ob-${color}-${tok.id}`}
                className={`token ${canSelect ? 'token--selectable' : ''}`}
                style={{ background: COLOR_HEX[color], left, top, zIndex: canSelect ? 10 : 5 }}
                onClick={() => canSelect && onSelectToken(color, tok.id)}
              />
            );
          });
        })}

        {/* Home base tokens */}
        {homeTokensList.map(({ color, tok, r, c, canSelect }) => {
          const left = `calc(${c * cellPct + cellPct / 2}% - 8px)`;
          const top  = `calc(${r * cellPct + cellPct / 2}% - 8px)`;
          return (
            <div
              key={`hm-${color}-${tok.id}`}
              className={`token ${canSelect ? 'token--selectable' : ''}`}
              style={{ background: COLOR_HEX[color], left, top, zIndex: canSelect ? 10 : 5 }}
              onClick={() => canSelect && onSelectToken(color, tok.id)}
            />
          );
        })}
      </div>
    </div>
  );
}

export default Board;
