import {
  PATHS, HOME_SLOTS, SAFE_CELLS,
  HOME_COL_START, CENTER_STEP,
} from './constants';

// ── TOKEN HELPERS ──

/** Create initial token state for a list of colors */
export function initTokens(colors) {
  const tokens = {};
  colors.forEach((color) => {
    tokens[color] = [0, 1, 2, 3].map((id) => ({
      id,
      step: -1,                    // -1 = at home base
      pos: HOME_SLOTS[color][id],  // [row, col] on board
    }));
  });
  return tokens;
}

/** Is a cell safe? (home column, start cell, or starred cell) */
export function isSafe(row, col, stepIdx) {
  if (stepIdx === 0) return true;
  if (stepIdx >= HOME_COL_START) return true;
  return SAFE_CELLS.has(`${row},${col}`);
}

// ── MOVE CALCULATION ──

/**
 * Returns list of tokens the current player CAN move given diceVal.
 * Each item: { color, id, type: 'enter'|'move', newStep }
 */
export function getSelectableTokens(tokens, color, diceVal) {
  const result = [];
  tokens[color].forEach((tok) => {
    if (tok.step === CENTER_STEP) return; // already finished

    if (tok.step < 0) {
      // Token at home — can only come out on a 6
      if (diceVal === 6) result.push({ color, id: tok.id, type: 'enter', newStep: 0 });
    } else {
      const newStep = tok.step + diceVal;
      if (newStep <= CENTER_STEP) {
        result.push({ color, id: tok.id, type: 'move', newStep });
      }
    }
  });
  return result;
}

/**
 * Applies a move: moves the token, kills opponent tokens on same cell (if not safe).
 * Returns a NEW tokens object (immutable update).
 */
export function moveToken(tokens, color, tokenId, diceVal, allColors) {
  const newTokens = JSON.parse(JSON.stringify(tokens));
  const tok = newTokens[color].find((t) => t.id === tokenId);
  const path = PATHS[color];

  if (tok.step < 0) {
    // Enter board
    tok.step = 0;
    tok.pos = path[0];
  } else {
    tok.step = Math.min(CENTER_STEP, tok.step + diceVal);
    tok.pos = path[tok.step];
  }

  // Kill opponent tokens sharing the same cell (only if not safe)
  if (tok.step < CENTER_STEP && !isSafe(tok.pos[0], tok.pos[1], tok.step)) {
    allColors
      .filter((c) => c !== color)
      .forEach((oColor) => {
        newTokens[oColor].forEach((oTok) => {
          if (oTok.step >= 0 && oTok.step < CENTER_STEP) {
            const [or, oc] = PATHS[oColor][oTok.step];
            if (or === tok.pos[0] && oc === tok.pos[1]) {
              oTok.step = -1;
              oTok.pos = HOME_SLOTS[oColor][oTok.id];
            }
          }
        });
      });
  }

  return newTokens;
}

/** Returns true when all 4 tokens of the player have reached center */
export function checkWin(tokens, color) {
  return tokens[color].every((t) => t.step === CENTER_STEP);
}

// ── AI HELPERS ──

/**
 * Simple AI: prefers moves that kill opponent tokens,
 * then highest-step token, then entering from home.
 */
export function aiPickToken(selectables, tokens, color, allColors) {
  if (selectables.length === 0) return null;

  // Score each selectable
  const scored = selectables.map((sel) => {
    let score = sel.newStep ?? 0;

    // Big bonus for killing an opponent
    if (sel.type === 'move') {
      const path = PATHS[color];
      const [nr, nc] = path[sel.newStep];
      allColors
        .filter((c) => c !== color)
        .forEach((oColor) => {
          tokens[oColor].forEach((oTok) => {
            if (oTok.step >= 0 && oTok.step < CENTER_STEP) {
              const [or, oc] = PATHS[oColor][oTok.step];
              if (or === nr && oc === nc) score += 30;
            }
          });
        });
    }

    return { ...sel, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0];
}
