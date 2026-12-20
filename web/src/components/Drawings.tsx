import type { CSSProperties, ReactNode } from "react";
import "./Drawings.css";

// Pictures drawn for this site. They are decoration, so screen readers skip them.

const swirlingBlades = Array.from({ length: 24 }, (_, index) => index);

// Blades of grass that circle whatever is inside, passing in front of it and behind it.
export function GrassSwirl({ children }: { children: ReactNode })
{
  return (
    <div className="grass-swirl">
      {children}
      {swirlingBlades.map((index) => (
        <div key={index} className="swirl-across" style={{ "--start": `${index * 70}ms` } as CSSProperties} aria-hidden="true">
          <div className="swirl-down">
            <svg viewBox="0 0 40 12">
              <path d="M0 8C12 0 26 0 40 5 27 5 14 8 3 12z"/>
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MowingScene()
{
  return (
    <div className="mowing-scene">
      <div className="cut-grass" />
      <div className="tall-grass" />
      <div className="mower-track">
        <svg className="mower" aria-hidden="true" viewBox="0 0 640 376" fill="#fff" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <MowerParts />
        </svg>
      </div>
    </div>
  );
}

// Used on the lawn and on the truck's trailer.
function MowerParts()
{
  return (
    <>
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
    </>
  );
}

export function Edger()
{
  return (
    <svg className="edger" aria-hidden="true" viewBox="0 62 420 382" fill="#fff" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 441h414" fill="none"/>
      <g className="edger-body">
        <path className="clippings" d="M34 372l-18-12M28 396l-20-2M46 350l-12-18M34 420l-16 4" fill="none" stroke="#2f6b47" strokeWidth="6"/>
        {/* Drawn flat, then tilted like someone is holding it */}
        <g transform="translate(96 388) rotate(-50)">
          <path d="M120 0v-40q0-12 12-12h40q12 0 12 12V0" fill="none" strokeWidth="11"/>
          <path d="M0 0h290" strokeWidth="14"/>
          <path d="M226 10l10 20 18-18" fill="none"/>
          <path d="M214 0h44" strokeWidth="26"/>
          <path d="M300 34h44v14q0 12-12 12h-20q-12 0-12-12z" fill="#1a1a1a"/>
          <rect x="282" y="-36" width="82" height="72" rx="10"/>
          <path d="M302-16h42M302 0h42M302 16h42" fill="none"/>
        </g>
        {/* Guard, wheel and blade */}
        <path d="M96 392 176 414" strokeWidth="12"/>
        <path d="M44 392a52 52 0 0 1 104 0z"/>
        <circle cx="176" cy="414" r="24" fill="#1a1a1a"/>
        <circle cx="176" cy="414" r="9"/>
        <rect className="edger-blade" x="88" y="348" width="16" height="88" rx="2" fill="#1a1a1a"/>
        <circle cx="96" cy="392" r="10"/>
      </g>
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

export function WeedScene()
{
  return (
    <div className="weed-scene">
      <Sprayer />
      <svg className="weed" aria-hidden="true" viewBox="0 0 260 260" fill="#1a1a1a" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path className="drops" d="M40 20v26M82 52v26M124 8v26M166 46v26M208 18v26" fill="none"/>
        <g className="weed-stem">
          <path d="M126 250c-6-40 4-70 0-116" fill="none" strokeWidth="8"/>
          <path d="M126 134V84M126 134 108 88M126 134l18-46M126 134 92 100M126 134l34-34M126 134l-42-14M126 134l42-14" fill="none" strokeWidth="8"/>
        </g>
        <path d="M126 256c-46 2-84-18-104-50 14 6 24 4 32-6 10 14 22 16 32 8 14 12 32 24 40 48zM126 256c46 2 84-18 104-50-14 6-24 4-32-6-10 14-22 16-32 8-14 12-32 24-40 48z"/>
      </svg>
    </div>
  );
}

export function TruckScene()
{
  return (
    <div className="truck-scene">
      <svg className="truck" aria-hidden="true" viewBox="0 0 760 238" fill="#fff" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        {/* Trailer, with the mower on it */}
        <svg x="104" y="54" width="212" height="125" viewBox="0 0 640 376" strokeWidth="11">
          <MowerParts />
        </svg>
        <path d="M60 180V96M60 120h24M60 148h24M84 180V96" fill="none"/>
        <path d="M350 188h56" fill="none" strokeWidth="9"/>
        <path d="M48 178h304v16H48z" fill="#1a1a1a"/>
        <Wheel x={208} y={210} size={25} />
        {/* Pickup */}
        <path d="M404 112h124l26-54q4-8 14-8h56q10 0 16 8l34 54 44 10q16 4 16 20v42q0 10-10 10H414q-10 0-10-10z"/>
        <path d="M546 112l20-40h22v40zM604 112V72h16l26 40z" fill="#1a1a1a"/>
        <path d="M530 114v78M596 114v78M560 130h16M404 130h124M714 144h18" fill="none"/>
        <Wheel x={466} y={200} size={35} />
        <Wheel x={666} y={200} size={35} />
      </svg>
    </div>
  );
}

function Wheel({ x, y, size }: { x: number; y: number; size: number })
{
  return (
    <g className="truck-wheel">
      <circle cx={x} cy={y} r={size} fill="#1a1a1a"/>
      <circle cx={x} cy={y} r={size / 2}/>
      <path d={`M${x - size / 2} ${y}h${size}M${x} ${y - size / 2}v${size}`}/>
    </g>
  );
}

export function SunScene()
{
  return (
    <svg className="sun-scene" aria-hidden="true" viewBox="0 0 600 290" fill="#fff" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M80 290a220 220 0 0 1 440 0" fill="none" strokeWidth="3" strokeDasharray="2 14"/>
      <g className="sun">
        <circle cx="520" cy="290" r="28" fill="#1a1a1a"/>
        <path d="M520 246v-14M551 259l10-10M564 290h14M551 321l10 10M520 334v14M489 321l-10 10M476 290h-14M489 259l-10-10" fill="none"/>
      </g>
      {/* House */}
      <path d="M228 290V206h144v84z"/>
      <path d="M208 212l92-68 92 68z" fill="#1a1a1a"/>
      <path d="M284 290v-52h32v52M246 226h22v24h-22zM332 226h22v24h-22z"/>
      <g fill="#1a1a1a" stroke="none" fontSize="24" fontWeight="700">
        <text x="120" y="278">7 am</text>
        <text x="448" y="278" textAnchor="end">9 pm</text>
      </g>
    </svg>
  );
}

export function CalendarScene()
{
  return (
    <svg className="calendar-scene" aria-hidden="true" viewBox="0 0 320 300" fill="#fff" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 46h280v251H20z"/>
      <path d="M20 46h280v54H20z" fill="#1a1a1a"/>
      <path d="M90 24v40M230 24v40" stroke="#fff" strokeWidth="18"/>
      <path d="M90 24v40M230 24v40" strokeWidth="9"/>
      <path d="M20 149h280M20 198h280M20 247h280M76 100v197M132 100v197M188 100v197M244 100v197" fill="none" strokeWidth="3"/>
      <path className="check" d="M188 172l26 30 50-72" fill="none" stroke="#2f6b47" strokeWidth="15"/>
    </svg>
  );
}
