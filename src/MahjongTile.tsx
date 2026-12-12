import { tileName } from "./tiles";
import "./mahjong-tile.css";

const ivory = "#fffdf5";
const ink = "#172b2d";
const blue = "#234e78";
const green = "#18634b";
const red = "#b32134";

type Mark = [x: number, y: number, color: string, angle?: number];

const circles: Record<number, Mark[]> = {
  1: [[24, 30, green]],
  2: [[24, 18, blue], [24, 41, blue]],
  3: [[13, 16, blue], [24, 30, red], [35, 44, blue]],
  4: [[14, 17, blue], [34, 17, blue], [14, 43, blue], [34, 43, blue]],
  5: [[13, 15, blue], [35, 15, blue], [24, 30, red], [13, 45, blue], [35, 45, blue]],
  6: [[15, 13, blue], [33, 13, blue], [15, 30, red], [33, 30, red], [15, 47, red], [33, 47, red]],
  7: [[11, 11, blue], [24, 17, blue], [37, 23, blue], [15, 35, red], [33, 35, red], [15, 49, red], [33, 49, red]],
  8: [10, 23, 37, 50].flatMap(y => [[15, y, blue], [33, y, blue]] as Mark[]),
  9: [14, 30, 46].flatMap(y => [10, 24, 38].map(x => [x, y, y === 30 ? red : blue] as Mark)),
};

const bamboo: Record<number, Mark[]> = {
  2: [[24, 16, green], [24, 44, green]],
  3: [[24, 16, green], [14, 44, green], [34, 44, green]],
  4: [[14, 16, green], [34, 16, green], [14, 44, green], [34, 44, green]],
  5: [[12, 15, green], [36, 15, green], [24, 30, red], [12, 45, green], [36, 45, green]],
  6: [16, 44].flatMap(y => [11, 24, 37].map(x => [x, y, green] as Mark)),
  7: [[24, 12, red], ...[30, 48].flatMap(y => [11, 24, 37].map(x => [x, y, green] as Mark))],
  8: [[10, 16, green], [19, 16, green, 44], [29, 16, green, -44], [38, 16, green],
    [10, 44, green], [19, 44, green, -44], [29, 44, green, 44], [38, 44, green]],
  9: [13, 30, 47].flatMap(y => [11, 24, 37].map(x => [x, y, x === 24 ? red : green] as Mark)),
};

function PinFace({ value, aka }: { value: number; aka: boolean }) {
  const radius = [0, 17, 9.5, 7.5, 8, 6.6, 6.7, 5.7, 5.6, 5.5][value];
  return circles[value].map(([x, y, color]) => <g key={x + "," + y} data-mark="circle" color={aka ? red : color}>
    <circle cx={x} cy={y} r={radius} fill="currentColor"/>
    <circle cx={x} cy={y} r={radius * .68} fill="none" stroke={ivory} strokeWidth={value === 1 ? 1.6 : 1.2}/>
    <circle cx={x} cy={y} r={radius * .34} fill={value === 1 ? red : ivory}/>
  </g>);
}

function Bird() {
  return <g data-mark="bird">
    <path fill={green} d="M25 35C14 35 8 29 7 19c5 5 9 6 14 6C15 21 14 15 15 9c5 7 10 11 16 13 1-5 4-9 8-9 3 0 5 2 5 5l-5 3c-1 10-6 16-14 18L12 49l3-12z"/>
    <path fill="none" stroke={ivory} strokeWidth="1.7" strokeLinecap="round" d="M15 29c5 3 11 3 15-1"/>
    <circle cx="40" cy="17" r="1.1" fill={ivory}/>
    <path fill="none" stroke={red} strokeWidth="2.5" strokeLinecap="round" d="m39 13 2-4m-13 30 1 6 6 2m-26 3h28"/>
  </g>;
}

function SouFace({ value, aka }: { value: number; aka: boolean }) {
  if (value === 1) return <Bird/>;
  return bamboo[value].map(([x, y, color, angle = 0]) => {
    const half = angle ? 5 : value === 7 || value === 9 ? 6 : value === 8 ? 9 : 10;
    return <g key={x + "," + y} data-mark="bamboo" color={aka ? red : color} transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M0 ${-half}v${half * 2}`} stroke="currentColor" strokeWidth="4.5" strokeLinecap="round"/>
      <path d={`M-2 ${-half + 1}h4M-2 0h4M-2 ${half - 1}h4`}
        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M-2 2h4" stroke={ivory} strokeWidth="1"/>
    </g>;
  });
}

function TileFace({ tile, aka }: { tile: string; aka: boolean }) {
  const [suit, rank] = tile;
  const value = aka ? 5 : Number(rank);
  if (suit === "p") return <PinFace value={value} aka={aka}/>;
  if (suit === "s") return <SouFace value={value} aka={aka}/>;
  if (suit === "m") return <g textAnchor="middle" className="mahjong-tile-letter">
    <text x="24" y="26" fontSize="23" fill={aka ? red : ink}>{tileName(tile).slice(-2, -1)}</text>
    <text x="24" y="50" fontSize="25" fill={red}>萬</text>
  </g>;
  // Japanese sets commonly leave the white dragon unmarked.
  if (tile === "z5") return null;
  return <text x="24" y="41" textAnchor="middle" fontSize="34" className="mahjong-tile-letter"
    fill={tile === "z6" ? green : tile === "z7" ? red : ink}>{tileName(tile)}</text>;
}

type Props = ({ tile: string; faceDown?: false } | { faceDown: true; tile?: never }) & {
  size?: "small" | "regular" | "fluid";
  sideways?: boolean;
  selected?: boolean;
  disabled?: boolean;
  decorative?: boolean;
};

export function MahjongTile({ tile, faceDown, size = "regular", sideways, selected, disabled, decorative }: Props) {
  const aka = tile?.[1] === "0";
  return <svg className={`mahjong-tile mahjong-tile--${size}`} viewBox={sideways ? "0 0 64 48" : "0 0 48 64"}
    data-sideways={sideways || undefined} data-face-down={faceDown || undefined}
    data-selected={selected || undefined} data-disabled={disabled || undefined}
    role={decorative ? undefined : "img"} aria-hidden={decorative || undefined}
    aria-label={decorative ? undefined : faceDown ? "裏向きの牌" : tileName(tile)} focusable="false">
    <g transform={sideways ? "translate(0 48) rotate(-90)" : undefined}>
      <rect x="1" y="5" width="46" height="58" rx="6" fill={faceDown ? "#a7763c" : "#9ab49e"} stroke="#657b69"/>
      <rect x="1" y="1" width="46" height="57" rx="6" fill={faceDown ? "#d6a356" : ivory}
        stroke={selected ? green : "#657b69"} strokeWidth={selected ? 2.6 : 1}/>
      {faceDown ? <rect x="5" y="5" width="38" height="49" rx="4" fill="none" stroke="#b78140"/>
        : <TileFace tile={tile} aka={aka}/>}
      {aka && <path data-mark="red-five" d="M40 2h-8l14 14V8a6 6 0 0 0-6-6z" fill={red}/>}
    </g>
    {selected && <g data-mark="selected" transform={sideways ? "translate(47 0)" : "translate(31 0)"}>
      <circle cx="9" cy="9" r="8" fill={green} stroke={ivory}/>
      <path d="m5 9 3 3 5-6" fill="none" stroke={ivory} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </g>}
    {disabled && <path data-mark="disabled" d={sideways ? "m53 37 7 7m0-7-7 7" : "m36 50 7 7m0-7-7 7"}
      fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round"/>}
  </svg>;
}
