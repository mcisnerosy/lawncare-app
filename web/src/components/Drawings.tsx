import "./Drawings.css";

// Pictures drawn for this site. They are decoration, so screen readers skip them.

export function MowingScene()
{
  return (
    <div className="mowing-scene">
      <div className="cut-grass" />
      <div className="tall-grass" />
      <div className="mower-track">
        <Mower />
      </div>
    </div>
  );
}

function Mower()
{
  return (
    <svg className="mower" aria-hidden="true" viewBox="0 0 640 376" fill="#fff" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      {/* Roll bar */}
      <path d="M124 214 104 34q-2-16 14-16h6q12 0 14 14l20 180z"/>
      {/* Engine */}
      <path d="M44 150q0-12 12-12h74v84H58q-14 0-14-14z"/>
      <path d="M62 158h48M62 174h48M62 190h48" fill="none"/>
      {/* Seat */}
      <path d="M176 78q-4-18 14-20 16-2 20 14l18 76h74q18 0 18 16t-18 16H212q-14 0-18-14z" fill="#1a1a1a"/>
      <path d="M206 124h66" stroke="#1a1a1a" strokeWidth="14"/>
      {/* Body and floor */}
      <path d="M76 232q12-52 70-52h170q14 0 18 14l18 62h132l28-34 14 10-30 46q-4 8-14 8H76z"/>
      <path d="M248 204h52M248 220h57" fill="none"/>
      {/* Control lever */}
      <path d="M322 208q34-22 34-62V92q0-10-10-10h-34" fill="none" strokeWidth="10"/>
      <path d="M334 82h-34" strokeWidth="18"/>
      {/* Front arm and wheel */}
      <path d="M470 286h74q18 0 18 18v36" fill="none" strokeWidth="12"/>
      <g className="front-wheel">
        <circle cx="562" cy="338" r="36" fill="#1a1a1a"/>
        <circle cx="562" cy="338" r="15"/>
        <path d="M562 323v30M547 338h30"/>
      </g>
      {/* Cutting deck */}
      <path d="M262 352l12-44q4-14 18-14h170q14 0 18 14l14 44z"/>
      <path d="M276 326h210" fill="none"/>
      {/* Back wheel */}
      <g className="back-wheel">
        <circle cx="160" cy="280" r="94" fill="#1a1a1a"/>
        <circle cx="160" cy="280" r="80" fill="none" stroke="#fff" strokeWidth="7" strokeDasharray="3 17.94" strokeLinecap="butt"/>
        <circle cx="160" cy="280" r="50"/>
        <circle cx="160" cy="280" r="14"/>
        <g fill="#1a1a1a" stroke="none"><circle cx="160" cy="248" r="5"/><circle cx="190" cy="270" r="5"/><circle cx="179" cy="306" r="5"/><circle cx="141" cy="306" r="5"/><circle cx="130" cy="270" r="5"/></g>
      </g>
    </svg>
  );
}

export function GrassClipping()
{
  return (
    <svg className="grass-clipping" aria-hidden="true" viewBox="0 0 360 560" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round">
      {/* The blade, with a straight cut at the bottom */}
      <path d="M92 544 146 526C128 400 150 250 326 14 170 130 60 330 92 544Z" fill="#1a1a1a" stroke="#1a1a1a" strokeWidth="5" strokeLinejoin="round"/>
      <path d="M119 526C103 372 144 214 290 60"/>
      <path d="M104 516C92 404 112 292 176 190M133 508C124 408 142 312 196 216" strokeWidth="2.5"/>
    </svg>
  );
}

export function Sprayer()
{
  return (
    <svg className="sprayer" aria-hidden="true" viewBox="30 10 410 526" fill="#fff" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      {/* Hose */}
      <path d="M232 486c60 44 118 10 112-60-4-40-14-52-14-84" fill="none" strokeWidth="10"/>
      {/* Pump handle */}
      <g className="pump">
        <path d="M141 96v84" strokeWidth="14"/>
        <path d="M90 70q0-16 16-16h70q16 0 16 16t-16 16h-70q-16 0-16-16z" fill="#1a1a1a"/>
      </g>
      <path d="M108 176h66v38h-66z" fill="#1a1a1a"/>
      {/* Tank */}
      <path d="M100 214h82q60 10 60 66v232q0 24-24 24H64q-24 0-24-24V280q0-56 60-66z"/>
      <path d="M40 300h202M40 478h202" fill="none"/>
      {/* The weed on the label */}
      <path d="M141 452v-74" fill="none"/>
      <path d="M141 450c-40 2-52-14-62-32 10 2 14 0 18-6 8 8 14 8 20 2 8 10 20 18 24 36zM141 450c40 2 52-14 62-32-10 2-14 0-18-6-8 8-14 8-20 2-8 10-20 18-24 36z" fill="#1a1a1a" strokeWidth="2"/>
      <path d="M141 376V330M141 376l-18-42M141 376l18-42M141 376l-33-30M141 376l33-30M141 376l-40-12M141 376l40-12" fill="none" strokeWidth="6"/>
      {/* Wand */}
      <path d="M330 262V74q0-20 18-26l22-8" fill="none" strokeWidth="9"/>
      <path d="M316 258h28v92q0 8-8 8h-12q-8 0-8-8z" fill="#1a1a1a"/>
      <path d="M316 274l-22 10v44" fill="none" strokeWidth="7"/>
      <path d="M366 28l10 24 14-6-10-24z" fill="#1a1a1a"/>
      {/* Spray */}
      <path className="spray" d="M402 28l22-14M406 36l28-2M404 46l24 12" fill="none"/>
    </svg>
  );
}
