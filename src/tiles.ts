import { emptyTiles, meldTiles, validStock, type Tiles } from "./score";

export const modes = ["手牌", "チー", "ポン", "大明槓", "暗槓", "加槓"] as const;
export type Mode = typeof modes[number];
export const rows = ["m", "p", "s", "z"].map(s =>
  Array.from({ length: s === "z" ? 7 : 9 }, (_, i) => s + (i + 1)));
export const tileName = (t: string) => t[0] === "z" ? "東南西北白發中"[+t[1] - 1] :
  (t[1] === "0" ? "赤五" : "一二三四五六七八九"[+t[1] - 1]) + ({ m: "萬", p: "筒", s: "索" }[t[0]]);
export const required = (h: Tiles) => 14 - h.melds.length * 3 - h.tiles.length;
export const samples: { label: string; hand: Tiles }[] = [
  { label: "順子系・平和", hand: {
    tiles: ["m1","m2","m3","m4","m5","m6","p2","p3","p4","p9","p9","s6","s7","s8"], melds: [], winner: 13,
  } },
  { label: "刻子系・対々和", hand: {
    tiles: ["p4","p4","p4","s7","s7","s7","z5","z5","z5","p9","p9"], melds: ["m222+"], winner: 10,
  } },
  { label: "特殊形・七対子", hand: {
    tiles: ["m1","m1","m9","m9","p2","p2","p9","p9","s3","s3","s7","s7","z4","z4"], melds: [], winner: 13,
  } },
];
export function insert(h: Tiles, tile: string, mode: Mode): Tiles | string {
  const [s, d] = tile;
  const n = Number(d) || 5;
  const melds = [...h.melds];
  let next = { ...h, melds };
  if (mode === "手牌") {
    next = { ...h, tiles: [...h.tiles, tile], winner: h.tiles.length };
  } else if (mode === "加槓") {
    const index = melds.findIndex(m => m[0] === s && m.replaceAll("0", "5")[1] === String(n) && /^.\d{3}\+$/.test(m));
    if (index < 0) return "同じ牌のポンを先に登録してください。";
    melds[index] += d;
  } else if (mode === "チー") {
    if (s === "z" || n > 7) return "チーは数牌の一〜七を先頭に選びます。";
    melds.push(s + d + "-" + (n + 1) + (n + 2));
  } else {
    const isKan = mode !== "ポン";
    const digits = String(n).repeat(isKan ? 3 : 2) + d;
    melds.push(s + digits + (mode === "暗槓" ? "" : "+"));
  }
  if (melds.length > 4 || required(next) < 0) return "必要な枚数を超えています。";
  return validStock([...next.tiles, ...melds.flatMap(meldTiles)]) ? next : "同じ牌は4枚まで、赤五は各色1枚です。五の槓は赤五を含めます。";
}
export function toggleRed(h: Tiles, index: number): Tiles | string {
  const m = h.melds[index];
  const changed = m.includes("0") ? m.replace("0","5") : m.replace("5","0");
  const melds = h.melds.map((v,i) => i === index ? changed : v);
  return validStock([...h.tiles, ...melds.flatMap(meldTiles)]) ? { ...h, melds } : "赤五・通常五の枚数を確認してください。";
}
export type History = Tiles[];
export const initialHistory: History = [emptyTiles];

export function replaceTile(h: Tiles, index: number, tile: string): Tiles | string {
  if (!h.tiles[index]) return "変更する牌を選択してください。";
  const tiles = h.tiles.map((t,i) => i === index ? tile : t);
  return validStock([...tiles, ...h.melds.flatMap(meldTiles)]) ? {...h, tiles} : "同じ牌は4枚まで、赤五は各色1枚です。";
}
export function removeTile(h: Tiles, index: number): Tiles {
  if (!h.tiles[index]) return h;
  const tiles = h.tiles.filter((_,i) => i !== index);
  return {...h, tiles, winner: h.winner === index ? tiles.length - 1 : h.winner > index ? h.winner - 1 : h.winner};
}
export function sortHand(h: Tiles): Tiles {
  const entries = h.tiles.map((tile,index) => ({tile,index}));
  const rank = (t: string) => "mpsz".indexOf(t[0]) * 10 + (Number(t[1]) || 5);
  entries.sort((a,b) => rank(a.tile) - rank(b.tile));
  return {...h, tiles: entries.map(e => e.tile), winner: entries.findIndex(e => e.index === h.winner)};
}
