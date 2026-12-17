import React from 'react';

const INK = '#2D1E17';
const PINE = '#1B5E3A';
const PINE_LIGHT = '#2D7A4F';
const RED = '#B82025';
const RED_SOFT = '#D64545';
const GOLD = '#D99B26';
const SNOW_BLUE = '#4A6E8C';
const CREAM = '#FFF8EE';
const SAGE = '#5E7E63';
const FOREST = '#294D35';

/**
 * Geometric 6-point crystal snowflake (pure SVG lines, flat stroke).
 */
export function SnowflakeVector({
  cx,
  cy,
  r,
  color = SNOW_BLUE,
  strokeWidth = 0.9,
}: {
  cx: number;
  cy: number;
  r: number;
  color?: string;
  strokeWidth?: number;
}) {
  const angles = [0, 60, 120, 180, 240, 300];
  return (
    <g
      transform={`translate(${cx}, ${cy})`}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      fill="none"
    >
      {angles.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x2 = Math.cos(rad) * r;
        const y2 = Math.sin(rad) * r;

        const b1 = r * 0.58;
        const b1x = Math.cos(rad) * b1;
        const b1y = Math.sin(rad) * b1;
        const tipLen = r * 0.32;
        const leftRad = ((deg - 45) * Math.PI) / 180;
        const rightRad = ((deg + 45) * Math.PI) / 180;

        return (
          <g key={deg}>
            <line x1={0} y1={0} x2={x2} y2={y2} />
            <line
              x1={b1x}
              y1={b1y}
              x2={b1x + Math.cos(leftRad) * tipLen}
              y2={b1y + Math.sin(leftRad) * tipLen}
            />
            <line
              x1={b1x}
              y1={b1y}
              x2={b1x + Math.cos(rightRad) * tipLen}
              y2={b1y + Math.sin(rightRad) * tipLen}
            />
          </g>
        );
      })}
      <circle cx={0} cy={0} r={Math.max(0.9, r * 0.12)} fill={color} stroke="none" />
    </g>
  );
}

/**
 * Evergreen pine corner spray with 3 holly berries.
 * Drawn anchored at (0, 0) extending +x (horizontal) and +y (vertical).
 * Flip into other corners using scaleX / scaleY = 1 or -1.
 */
export function PineCornerSpray({
  x,
  y,
  scaleX = 1,
  scaleY = 1,
  armX = 86,
  armY = 82,
}: {
  x: number;
  y: number;
  scaleX?: 1 | -1;
  scaleY?: 1 | -1;
  armX?: number;
  armY?: number;
}) {
  const hSteps = Math.floor((armX - 10) / 4.5);
  const vSteps = Math.floor((armY - 10) / 4.5);

  return (
    <g transform={`translate(${x}, ${y}) scale(${scaleX}, ${scaleY})`}>
      {/* Horizontal pine branch stem + needles */}
      <line
        x1={8}
        y1={5}
        x2={armX}
        y2={5}
        stroke={PINE}
        strokeWidth={1.1}
        strokeLinecap="round"
      />
      {Array.from({ length: hSteps }, (_, i) => {
        const px = 11 + i * 4.5;
        const taper = 1 - (i / hSteps) * 0.35;
        const len = 7.5 * taper;
        return (
          <g key={`h-${i}`} stroke={PINE} strokeWidth={0.85} strokeLinecap="round">
            <line x1={px} y1={5} x2={px + 3.2} y2={5 - len * 0.72} />
            <line x1={px} y1={5} x2={px + 3.2} y2={5 + len} />
          </g>
        );
      })}

      {/* Vertical pine branch stem + needles */}
      <line
        x1={5}
        y1={8}
        x2={5}
        y2={armY}
        stroke={PINE}
        strokeWidth={1.1}
        strokeLinecap="round"
      />
      {Array.from({ length: vSteps }, (_, i) => {
        const py = 11 + i * 4.5;
        const taper = 1 - (i / vSteps) * 0.35;
        const len = 7.5 * taper;
        return (
          <g key={`v-${i}`} stroke={PINE} strokeWidth={0.85} strokeLinecap="round">
            <line x1={5} y1={py} x2={5 - len * 0.65} y2={py + 3.2} />
            <line x1={5} y1={py} x2={5 + len} y2={py + 3.2} />
          </g>
        );
      })}

      {/* Cluster of 3 holly berries at corner */}
      <circle cx={6} cy={6.5} r={4.2} fill={RED} stroke="#6E1216" strokeWidth={0.7} />
      <circle cx={14} cy={5.5} r={3.6} fill={RED} stroke="#6E1216" strokeWidth={0.7} />
      <circle cx={5.5} cy={14.2} r={3.5} fill={RED} stroke="#6E1216" strokeWidth={0.7} />
      <circle cx={4.8} cy={5.2} r={1.1} fill="#F29B9E" />
      <circle cx={13} cy={4.4} r={0.95} fill="#F29B9E" />
      <circle cx={4.4} cy={13.1} r={0.95} fill="#F29B9E" />
    </g>
  );
}

/**
 * Centered holly leaf & twin berry divider below subtitle.
 */
export function HollyDivider({
  cx,
  cy,
  halfWidth = 86,
}: {
  cx: number;
  cy: number;
  halfWidth?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle cx={-halfWidth} cy={0} r={1.4} fill={PINE} />
      <line x1={-halfWidth + 5} y1={0} x2={-18} y2={0} stroke={PINE} strokeWidth={0.7} />
      <line x1={18} y1={0} x2={halfWidth - 5} y2={0} stroke={PINE} strokeWidth={0.7} />
      <circle cx={halfWidth} cy={0} r={1.4} fill={PINE} />

      {/* Left & Right holly leaves */}
      <path
        d="M -2,0 C -6,-5 -11,-4 -15,0 C -11,4 -6,5 -2,0 Z"
        fill={PINE}
      />
      <path
        d="M 2,0 C 6,-5 11,-4 15,0 C 11,4 6,5 2,0 Z"
        fill={PINE}
      />
      {/* Twin red berries */}
      <circle cx={-2.5} cy={0} r={2.7} fill={RED} />
      <circle cx={2.5} cy={0} r={2.7} fill={RED} />
      <circle cx={-3.2} cy={-0.8} r={0.7} fill="#F29B9E" />
      <circle cx={1.8} cy={-0.8} r={0.7} fill="#F29B9E" />
    </g>
  );
}

/**
 * Simple red-outlined gift box for bottom center border accent.
 */
export function GiftBoxAccent({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g transform={`translate(${cx}, ${cy})`} fill="none" stroke={RED} strokeWidth={1.1}>
      <rect x={-7.5} y={-4} width={15} height={12} rx={1} fill="#FFFFFF" />
      <rect x={-8.5} y={-7} width={17} height={3.5} rx={0.8} fill="#FFFFFF" />
      <line x1={0} y1={-7} x2={0} y2={8} />
      <path d="M 0,-7 C -2,-11 -7,-11 -5,-7.5 C -4,-6.5 -1.5,-7 0,-7 Z" />
      <path d="M 0,-7 C 2,-11 7,-11 5,-7.5 C 4,-6.5 1.5,-7 0,-7 Z" />
    </g>
  );
}

/**
 * Hanging holiday bauble ornament (red or green).
 */
export function OrnamentBauble({
  cx,
  cy,
  r = 6.5,
  variant = 'red',
}: {
  cx: number;
  cy: number;
  r?: number;
  variant?: 'red' | 'green';
}) {
  const body = variant === 'red' ? RED : PINE_LIGHT;
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <rect
        x={-2.1}
        y={-r - 2.4}
        width={4.2}
        height={2.8}
        rx={0.6}
        fill={GOLD}
        stroke={INK}
        strokeWidth={0.65}
      />
      <circle cx={0} cy={0} r={r} fill={body} stroke={INK} strokeWidth={0.75} />
      <path
        d={`M ${-r + 0.6},${-0.5} Q 0,${2.2} ${r - 0.6},${-0.5}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={1.4}
      />
      <circle cx={-r * 0.34} cy={-r * 0.34} r={r * 0.16} fill="#FFFFFF" />
    </g>
  );
}

/**
 * Pure-vector Snowman character (base size ~56w x 78h centered at 0,0).
 */
export function SnowmanCharacter({
  cx,
  cy,
  scale = 1,
}: {
  cx: number;
  cy: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Stick arms */}
      <path
        d="M -16,6 L -30,-2 M -25,1 L -28,-6 M -26,0 L -32,2"
        stroke="#704324"
        strokeWidth={2.2}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 16,6 L 30,-2 M 25,1 L 28,-6 M 26,0 L 32,2"
        stroke="#704324"
        strokeWidth={2.2}
        strokeLinecap="round"
        fill="none"
      />
      {/* Bottom snow body */}
      <circle cx={0} cy={17} r={19} fill="#FFFFFF" stroke={INK} strokeWidth={1.5} />
      {/* Head */}
      <circle cx={0} cy={-9} r={13} fill="#FFFFFF" stroke={INK} strokeWidth={1.5} />
      {/* Scarf wrap & hanging tail */}
      <rect x={-13} y={0} width={26} height={6} rx={3} fill={RED} stroke={INK} strokeWidth={1.2} />
      <path
        d="M -10,5 L -15,17 L -8,18 L -4,6 Z"
        fill={RED}
        stroke={INK}
        strokeWidth={1.2}
      />
      <line x1={-13.5} y1={13} x2={-8} y2={14} stroke="#FFFFFF" strokeWidth={1.2} />
      {/* Top Hat */}
      <rect x={-15} y={-23} width={30} height={4.2} rx={2} fill={PINE} stroke={INK} strokeWidth={1.3} />
      <rect x={-10.5} y={-37} width={21} height={15} rx={2} fill={PINE} stroke={INK} strokeWidth={1.3} />
      <rect x={-10.5} y={-26.5} width={21} height={4} fill={RED} stroke={INK} strokeWidth={0.9} />
      {/* Face */}
      <circle cx={-4.5} cy={-12} r={1.8} fill={INK} />
      <circle cx={4.5} cy={-12} r={1.8} fill={INK} />
      <circle cx={-7.8} cy={-8.5} r={2.1} fill="#F4A5A5" />
      <circle cx={7.8} cy={-8.5} r={2.1} fill="#F4A5A5" />
      {/* Carrot nose */}
      <polygon points="0,-10 11,-7.5 0,-6" fill="#E87A24" stroke={INK} strokeWidth={0.9} />
      {/* Smile dots */}
      <circle cx={-4} cy={-4.2} r={1} fill={INK} />
      <circle cx={-1.3} cy={-3.4} r={1} fill={INK} />
      <circle cx={1.6} cy={-3.4} r={1} fill={INK} />
      <circle cx={4.2} cy={-4.2} r={1} fill={INK} />
      {/* Coal buttons */}
      <circle cx={0} cy={11} r={2.1} fill={INK} />
      <circle cx={0} cy={18} r={2.1} fill={INK} />
      <circle cx={0} cy={25} r={2.1} fill={INK} />
    </g>
  );
}

/**
 * Pure-vector Reindeer Pup character (base size ~56w x 76h centered at 0,0).
 */
export function ReindeerPupCharacter({
  cx,
  cy,
  scale = 1,
}: {
  cx: number;
  cy: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Antlers */}
      <path
        d="M -9,-22 C -14,-31 -19,-33 -21,-37 M -14,-30 L -11,-37 M -16,-28 L -22,-27"
        stroke="#6B4423"
        strokeWidth={3.2}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 9,-22 C 14,-31 19,-33 21,-37 M 14,-30 L 11,-37 M 16,-28 L 22,-27"
        stroke="#6B4423"
        strokeWidth={3.2}
        strokeLinecap="round"
        fill="none"
      />
      {/* Floppy ears */}
      <ellipse cx={-18} cy={-7} rx={6.5} ry={11} transform="rotate(14 -18 -7)" fill="#6B4423" stroke={INK} strokeWidth={1.4} />
      <ellipse cx={18} cy={-7} rx={6.5} ry={11} transform="rotate(-14 18 -7)" fill="#6B4423" stroke={INK} strokeWidth={1.4} />
      {/* Body */}
      <ellipse cx={0} cy={17} rx={16.5} ry={16} fill="#8C5A34" stroke={INK} strokeWidth={1.5} />
      <ellipse cx={0} cy={19} rx={10.5} ry={11} fill="#F2DEC4" />
      {/* Paws */}
      <ellipse cx={-12} cy={31} rx={7} ry={5} fill="#8C5A34" stroke={INK} strokeWidth={1.4} />
      <ellipse cx={12} cy={31} rx={7} ry={5} fill="#8C5A34" stroke={INK} strokeWidth={1.4} />
      <ellipse cx={-12} cy={31.5} rx={4} ry={2.6} fill="#F2DEC4" />
      <ellipse cx={12} cy={31.5} rx={4} ry={2.6} fill="#F2DEC4" />
      {/* Green Scarf */}
      <rect x={-13} y={1} width={26} height={6} rx={3} fill={PINE} stroke={INK} strokeWidth={1.2} />
      <path d="M 5,6 L 11,17 L 17,15 L 11,5 Z" fill={PINE} stroke={INK} strokeWidth={1.2} />
      <line x1={8} y1={13} x2={14.5} y2={11} stroke={GOLD} strokeWidth={1.2} />
      {/* Head */}
      <circle cx={0} cy={-10} r={14.5} fill="#8C5A34" stroke={INK} strokeWidth={1.5} />
      {/* Muzzle */}
      <ellipse cx={0} cy={-5.5} rx={8.5} ry={6.2} fill="#F2DEC4" />
      {/* Eyes & cheeks */}
      <circle cx={-5.8} cy={-13} r={2} fill={INK} />
      <circle cx={5.8} cy={-13} r={2} fill={INK} />
      <circle cx={-6.4} cy={-13.7} r={0.65} fill="#FFFFFF" />
      <circle cx={5.2} cy={-13.7} r={0.65} fill="#FFFFFF" />
      <circle cx={-9.5} cy={-8.5} r={2.2} fill="#F29B9E" />
      <circle cx={9.5} cy={-8.5} r={2.2} fill="#F29B9E" />
      {/* Red Rudolph Nose */}
      <circle cx={0} cy={-8} r={3.6} fill={RED} stroke={INK} strokeWidth={1} />
      <circle cx={-1.1} cy={-9.1} r={1} fill="#F7B3B3" />
      {/* Smile */}
      <path d="M -3.5,-3.2 Q 0,-0.8 3.5,-3.2" fill="none" stroke={INK} strokeWidth={1.2} strokeLinecap="round" />
    </g>
  );
}

/**
 * Pure-vector Winter Penguin character (base size ~48w x 58h centered at 0,0).
 */
export function PenguinCharacter({
  cx,
  cy,
  scale = 1,
}: {
  cx: number;
  cy: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Feet */}
      <ellipse cx={-8} cy={22} rx={6} ry={3.2} fill="#E88B28" stroke={INK} strokeWidth={1.2} />
      <ellipse cx={8} cy={22} rx={6} ry={3.2} fill="#E88B28" stroke={INK} strokeWidth={1.2} />
      {/* Wings */}
      <ellipse cx={-17} cy={4} rx={5.5} ry={12} transform="rotate(18 -17 4)" fill="#2D3B4E" stroke={INK} strokeWidth={1.4} />
      <ellipse cx={17} cy={4} rx={5.5} ry={12} transform="rotate(-18 17 4)" fill="#2D3B4E" stroke={INK} strokeWidth={1.4} />
      {/* Body */}
      <ellipse cx={0} cy={4} rx={16} ry={19} fill="#2D3B4E" stroke={INK} strokeWidth={1.5} />
      {/* White belly & face */}
      <ellipse cx={0} cy={8} rx={11.5} ry={13.5} fill="#FFFFFF" />
      <circle cx={-4.5} cy={-6} r={6} fill="#FFFFFF" />
      <circle cx={4.5} cy={-6} r={6} fill="#FFFFFF" />
      {/* Beanie Hat */}
      <path d="M -12,-14 C -11,-24 11,-24 12,-14 Z" fill={RED} stroke={INK} strokeWidth={1.3} />
      <rect x={-13} y={-15.5} width={26} height={4.5} rx={2.2} fill="#FFFFFF" stroke={INK} strokeWidth={1.2} />
      <circle cx={0} cy={-24} r={3.6} fill="#FFFFFF" stroke={INK} strokeWidth={1.2} />
      {/* Green Scarf */}
      <rect x={-13.5} y={-1} width={27} height={5} rx={2.5} fill={PINE} stroke={INK} strokeWidth={1.1} />
      <path d="M 6,3 L 10,12 L 15,10 L 11,2 Z" fill={PINE} stroke={INK} strokeWidth={1.1} />
      {/* Eyes, cheeks & beak */}
      <circle cx={-5} cy={-7} r={1.8} fill={INK} />
      <circle cx={5} cy={-7} r={1.8} fill={INK} />
      <circle cx={-8.2} cy={-4.2} r={2} fill="#F4A5A5" />
      <circle cx={8.2} cy={-4.2} r={2} fill="#F4A5A5" />
      <polygon points="-3.6,-5.5 3.6,-5.5 0,-1.8" fill="#E88B28" stroke={INK} strokeWidth={0.9} />
    </g>
  );
}

/**
 * Pure-vector Cheerful Elf character (base size ~48w x 56h centered at 0,0).
 */
export function ElfCharacter({
  cx,
  cy,
  scale = 1,
  hatColor = 'green',
}: {
  cx: number;
  cy: number;
  scale?: number;
  hatColor?: 'green' | 'red';
}) {
  const primaryHat = hatColor === 'green' ? PINE : RED;
  const trim = hatColor === 'green' ? RED : '#FFFFFF';
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Elf Ears */}
      <polygon points="-13,-8 -20,-12 -14,-3" fill="#F8D2B5" stroke={INK} strokeWidth={1.2} />
      <polygon points="13,-8 20,-12 14,-3" fill="#F8D2B5" stroke={INK} strokeWidth={1.2} />
      {/* Tunic Body */}
      <path d="M -11,4 L 11,4 L 14,19 L -14,19 Z" fill={PINE} stroke={INK} strokeWidth={1.4} />
      {/* Red collar */}
      <polygon points="-10,4 -4,9 0,5 4,9 10,4" fill={RED} stroke={INK} strokeWidth={1} />
      {/* Belt & Gold Buckle */}
      <rect x={-12.5} y={13} width={25} height={3.5} fill="#3B2516" />
      <rect x={-3.2} y={12.4} width={6.4} height={4.6} rx={0.8} fill={GOLD} stroke={INK} strokeWidth={0.8} />
      {/* Shoes */}
      <ellipse cx={-12} cy={21} rx={5.5} ry={3.2} fill={RED} stroke={INK} strokeWidth={1.2} />
      <ellipse cx={12} cy={21} rx={5.5} ry={3.2} fill={RED} stroke={INK} strokeWidth={1.2} />
      {/* Arms */}
      <circle cx={-14} cy={10} r={3.5} fill="#F8D2B5" stroke={INK} strokeWidth={1.1} />
      <circle cx={14} cy={10} r={3.5} fill="#F8D2B5" stroke={INK} strokeWidth={1.1} />
      {/* Head */}
      <circle cx={0} cy={-6} r={12.5} fill="#F8D2B5" stroke={INK} strokeWidth={1.4} />
      {/* Hair bangs */}
      <path d="M -11,-11 Q -5,-15 0,-11 Q 5,-15 11,-11 L 12,-14 L -12,-14 Z" fill="#7D4927" />
      {/* Pointy Elf Hat */}
      <path d="M -13,-13 C -10,-27 8,-30 16,-19 C 11,-19 9,-15 13,-13 Z" fill={primaryHat} stroke={INK} strokeWidth={1.3} />
      <rect x={-14} y={-15.5} width={28} height={4} rx={2} fill={trim} stroke={INK} strokeWidth={1.1} />
      <circle cx={16.5} cy={-18.5} r={2.8} fill={GOLD} stroke={INK} strokeWidth={1} />
      {/* Face */}
      <circle cx={-4.5} cy={-6.5} r={1.7} fill={INK} />
      <circle cx={4.5} cy={-6.5} r={1.7} fill={INK} />
      <circle cx={-7.8} cy={-3.8} r={2} fill="#F4A5A5" />
      <circle cx={7.8} cy={-3.8} r={2} fill="#F4A5A5" />
      <path d="M -3.5,-2.5 Q 0,1.2 3.5,-2.5 Z" fill={RED_SOFT} stroke={INK} strokeWidth={0.8} />
    </g>
  );
}

/**
 * Pure-vector Candy Cane with evergreen bow.
 */
export function CandyCaneCharacter({
  cx,
  cy,
  scale = 1,
}: {
  cx: number;
  cy: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <path
        d="M -9,-10 C -9,-21 7,-21 7,-10 L 7,19 C 7,22 1,22 1,19 L 1,-10 C 1,-14 -3,-14 -3,-10 C -3,-7 -9,-7 -9,-10 Z"
        fill="#FFFFFF"
        stroke={INK}
        strokeWidth={1.3}
      />
      {/* Red stripes */}
      <line x1={1.4} y1={-4} x2={6.6} y2={-6} stroke={RED} strokeWidth={3} />
      <line x1={1.4} y1={4} x2={6.6} y2={2} stroke={RED} strokeWidth={3} />
      <line x1={1.4} y1={12} x2={6.6} y2={10} stroke={RED} strokeWidth={3} />
      <line x1={-7.8} y1={-12.5} x2={-3.8} y2={-15.5} stroke={RED} strokeWidth={2.8} />
      <line x1={-1} y1={-18.5} x2={3} y2={-14.5} stroke={RED} strokeWidth={2.8} />
      {/* Green ribbon bow */}
      <polygon points="4,-2 -4,-7 -4,3" fill={PINE} stroke={INK} strokeWidth={1} />
      <polygon points="4,-2 12,-7 12,3" fill={PINE} stroke={INK} strokeWidth={1} />
      <circle cx={4} cy={-2} r={2.4} fill={RED} stroke={INK} strokeWidth={0.9} />
    </g>
  );
}

/**
 * Pure-vector Gingerbread Man cookie.
 */
export function GingerbreadCharacter({
  cx,
  cy,
  scale = 1,
}: {
  cx: number;
  cy: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Arms & legs */}
      <line x1={-13} y1={0} x2={13} y2={0} stroke="#B87338" strokeWidth={7} strokeLinecap="round" />
      <line x1={-6} y1={8} x2={-9} y2={18} stroke="#B87338" strokeWidth={7} strokeLinecap="round" />
      <line x1={6} y1={8} x2={9} y2={18} stroke="#B87338" strokeWidth={7} strokeLinecap="round" />
      {/* Outline stroke */}
      <circle cx={0} cy={-10} r={9} fill="#B87338" stroke={INK} strokeWidth={1.3} />
      <rect x={-7.5} y={-2} width={15} height={15} rx={6} fill="#B87338" stroke={INK} strokeWidth={1.3} />
      {/* White icing trim */}
      <line x1={-12} y1={-1.5} x2={-12} y2={1.5} stroke="#FFFFFF" strokeWidth={1.6} />
      <line x1={12} y1={-1.5} x2={12} y2={1.5} stroke="#FFFFFF" strokeWidth={1.6} />
      {/* Bow tie */}
      <polygon points="0,0 -4.5,-2.5 -4.5,2.5" fill={RED} />
      <polygon points="0,0 4.5,-2.5 4.5,2.5" fill={RED} />
      {/* Face & buttons */}
      <circle cx={-3.2} cy={-11.5} r={1.4} fill={INK} />
      <circle cx={3.2} cy={-11.5} r={1.4} fill={INK} />
      <path d="M -3,-7.5 Q 0,-5.2 3,-7.5" fill="none" stroke="#FFFFFF" strokeWidth={1.2} strokeLinecap="round" />
      <circle cx={0} cy={5.5} r={1.6} fill={PINE} />
      <circle cx={0} cy={10} r={1.6} fill={RED} />
    </g>
  );
}

/**
 * Pure-vector Cozy Red Mitten.
 */
export function MittenCharacter({
  cx,
  cy,
  scale = 1,
}: {
  cx: number;
  cy: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Thumb */}
      <ellipse cx={9} cy={1} rx={4.5} ry={6.5} transform="rotate(34 9 1)" fill={RED} stroke={INK} strokeWidth={1.3} />
      {/* Mitten body */}
      <path d="M -10,10 L -10,-4 C -10,-15 8,-15 8,-4 L 8,10 Z" fill={RED} stroke={INK} strokeWidth={1.3} />
      {/* White ribbed cuff */}
      <rect x={-11} y={9} width={20} height={6.5} rx={2} fill="#FFFFFF" stroke={INK} strokeWidth={1.2} />
      <line x1={-6} y1={9.5} x2={-6} y2={15} stroke="#CBD5E1" strokeWidth={1} />
      <line x1={-1} y1={9.5} x2={-1} y2={15} stroke="#CBD5E1" strokeWidth={1} />
      <line x1={4} y1={9.5} x2={4} y2={15} stroke="#CBD5E1" strokeWidth={1} />
      {/* Little white heart */}
      <path d="M -1,-2 C -1,-5 -5,-5 -5,-2 C -5,0.5 -1,3 -1,3 C -1,3 3,0.5 3,-2 C 3,-5 -1,-5 -1,-2 Z" fill={CREAM} />
    </g>
  );
}

/**
 * Cozy Botanical theme corner eucalyptus sprig (pure SVG paths, flat fills).
 */
export function BotanicalCornerSprig({
  x,
  y,
  scaleX = 1,
  scaleY = 1,
}: {
  x: number;
  y: number;
  scaleX?: 1 | -1;
  scaleY?: 1 | -1;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scaleX}, ${scaleY})`}>
      {/* Curved stems */}
      <path
        d="M 4,4 Q 24,5 56,11"
        fill="none"
        stroke={FOREST}
        strokeWidth={1.1}
        strokeLinecap="round"
      />
      <path
        d="M 4,4 Q 6,26 11,54"
        fill="none"
        stroke={FOREST}
        strokeWidth={1.1}
        strokeLinecap="round"
      />
      {/* Leaves along horizontal branch */}
      <ellipse cx={18} cy={4} rx={5.5} ry={2.8} transform="rotate(-22 18 4)" fill={SAGE} />
      <ellipse cx={25} cy={11} rx={5.5} ry={2.8} transform="rotate(24 25 11)" fill={SAGE} />
      <ellipse cx={36} cy={6.5} rx={5} ry={2.5} transform="rotate(-18 36 6.5)" fill={FOREST} />
      <ellipse cx={44} cy={13} rx={4.8} ry={2.4} transform="rotate(20 44 13)" fill={SAGE} />
      <ellipse cx={56} cy={11} rx={4.2} ry={2.1} transform="rotate(8 56 11)" fill={FOREST} />
      {/* Leaves along vertical branch */}
      <ellipse cx={4} cy={19} rx={2.8} ry={5.5} transform="rotate(20 4 19)" fill={SAGE} />
      <ellipse cx={11} cy={27} rx={2.8} ry={5.5} transform="rotate(-24 11 27)" fill={SAGE} />
      <ellipse cx={6.5} cy={38} rx={2.5} ry={5} transform="rotate(18 6.5 38)" fill={FOREST} />
      <ellipse cx={13} cy={46} rx={2.4} ry={4.6} transform="rotate(-20 13 46)" fill={SAGE} />
      <ellipse cx={11} cy={55} rx={2.1} ry={4} transform="rotate(-8 11 55)" fill={FOREST} />
      {/* Tiny terracotta accent bud */}
      <circle cx={6.5} cy={6.5} r={2.3} fill="#B85D43" />
    </g>
  );
}

/**
 * Cozy Botanical centered divider under subtitle.
 */
export function BotanicalDivider({
  cx,
  cy,
  halfWidth = 78,
}: {
  cx: number;
  cy: number;
  halfWidth?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <line x1={-halfWidth} y1={0} x2={-16} y2={0} stroke={SAGE} strokeWidth={0.75} />
      <line x1={16} y1={0} x2={halfWidth} y2={0} stroke={SAGE} strokeWidth={0.75} />
      <ellipse cx={-7} cy={0} rx={5.5} ry={2.3} fill={SAGE} />
      <ellipse cx={7} cy={0} rx={5.5} ry={2.3} fill={SAGE} />
      <circle cx={0} cy={0} r={2} fill="#B85D43" />
    </g>
  );
}
