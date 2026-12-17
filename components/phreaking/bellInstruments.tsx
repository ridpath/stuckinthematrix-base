import React from 'react';

/* Presentational Bell test-set instruments. Pure SVG/CSS: no game state,
   no persistence; every value comes in through props. All decorative
   (aria-hidden) — the readable values stay in the surrounding text. */

const PIVOT_X = 32;
const PIVOT_Y = 50;
const SWEEP = 55; // degrees either side of vertical

const angleFor = (value: number, max: number) =>
  -SWEEP + (Math.max(0, Math.min(max, value)) / max) * SWEEP * 2;

const polar = (deg: number, r: number) => {
  const rad = (deg * Math.PI) / 180;
  return { x: PIVOT_X + r * Math.sin(rad), y: PIVOT_Y - r * Math.cos(rad) };
};

const arcPath = (from: number, to: number, r: number, max: number) => {
  const a = polar(angleFor(from, max), r);
  const b = polar(angleFor(to, max), r);
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${r} ${r} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
};

/** Moving-coil panel meter (Simpson-style ivory face, mirror scale, 0–100 V). */
export const LineVoltageGauge: React.FC<{ volts: number; className?: string }> = ({ volts, className = '' }) => {
  const max = 100;
  const ticks = Array.from({ length: 11 }, (_, i) => i * 10);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 58"
      className={`bell-meter block shrink-0 ${className}`}
      focusable="false"
    >
      <defs>
        <linearGradient id="bellMeterFace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F1EADA" />
          <stop offset="1" stopColor="#D6CBB2" />
        </linearGradient>
        <linearGradient id="bellMeterGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.38" />
          <stop offset="0.35" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="0.36" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Bezel + face */}
      <rect x="0.5" y="0.5" width="63" height="57" rx="3" fill="#1A201C" stroke="#3D4943" />
      <rect x="3" y="3" width="58" height="52" rx="2" fill="url(#bellMeterFace)" />
      {/* Zones: loop (amber), idle battery (cobalt), ringing (red) */}
      <path d={arcPath(4, 20, 40, max)} stroke="#C98A2B" strokeWidth="3" fill="none" />
      <path d={arcPath(40, 56, 40, max)} stroke="#2D6DA6" strokeWidth="3" fill="none" />
      <path d={arcPath(80, 100, 40, max)} stroke="#B8432E" strokeWidth="3" fill="none" />
      {/* Scale + anti-parallax mirror strip */}
      <path d={arcPath(0, 100, 36.5, max)} stroke="#111714" strokeWidth="0.6" fill="none" />
      <path d={arcPath(0, 100, 33.5, max)} stroke="#9AA3AC" strokeWidth="2" fill="none" opacity="0.7" />
      {ticks.map((v) => {
        const major = v % 50 === 0;
        const a = polar(angleFor(v, max), 36.5);
        const b = polar(angleFor(v, max), major ? 30 : 33);
        return <line key={v} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#111714" strokeWidth={major ? 1 : 0.6} />;
      })}
      {/* Needle */}
      <g
        className="bell-meter-needle"
        style={{ transform: `rotate(${angleFor(volts, max)}deg)`, transformOrigin: `${PIVOT_X}px ${PIVOT_Y}px` }}
      >
        <line x1={PIVOT_X} y1={PIVOT_Y + 2} x2={PIVOT_X} y2={PIVOT_Y - 38} stroke="#111714" strokeWidth="1" strokeLinecap="round" />
        <line x1={PIVOT_X} y1={PIVOT_Y - 30} x2={PIVOT_X} y2={PIVOT_Y - 38} stroke="#C0392B" strokeWidth="1" strokeLinecap="round" />
      </g>
      {/* Pivot boss + zero-adjust screw */}
      <rect x="3" y="47" width="58" height="8" fill="#1A201C" />
      <circle cx={PIVOT_X} cy={PIVOT_Y} r="3" fill="#2B332F" stroke="#0A0D0C" strokeWidth="0.6" />
      <line x1={PIVOT_X - 1.8} y1={PIVOT_Y} x2={PIVOT_X + 1.8} y2={PIVOT_Y} stroke="#0A0D0C" strokeWidth="0.6" />
      {/* Glass reflection */}
      <rect x="3" y="3" width="58" height="44" rx="2" fill="url(#bellMeterGlass)" />
    </svg>
  );
};
