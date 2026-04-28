import React from 'react';
import './DiceFace.css';

// Pip layout for each dice value (6 pip slots: top-left, top-right, mid-left, mid-right, bot-left, bot-right)
const PIP_LAYOUTS = {
  1: [false, false, false, false, true,  false],
  2: [true,  false, false, false, false, true ],
  3: [true,  false, false, true,  false, true ],
  4: [true,  true,  false, false, true,  true ],
  5: [true,  true,  false, true,  true,  true ],
  6: [true,  true,  true,  true,  true,  true ],
};

function DiceFace({ value, rolling }) {
  const pips = PIP_LAYOUTS[value] || Array(6).fill(false);

  return (
    <div className={`dice-face ${rolling ? 'dice-rolling' : ''}`}>
      {pips.map((on, i) => (
        <div key={i} className={`pip ${on ? 'pip--on' : ''}`} />
      ))}
    </div>
  );
}

export default DiceFace;
