export type GroupKind = "チー" | "ポン" | "大明槓" | "加槓" | "暗槓" | "暗刻";
export type TileClass = "中張牌" | "幺九牌";
export type Group = { kind: GroupKind; tiles: TileClass };
export type Wind = "東" | "南" | "西" | "北";
export type Wait = "両面" | "嵌張" | "辺張" | "単騎" | "双碰";
export interface Hand {
  win: "ロン" | "ツモ" | "七対子";
  groups: Group[];
  pair: "数牌" | "三元牌" | Wind;
  round: Wind;
  seat: Wind;
  wait: Wait;
  winningClass: TileClass;
}

export const initialHand: Hand = {
  win: "ロン", groups: [], pair: "数牌", round: "東", seat: "南",
  wait: "両面", winningClass: "中張牌",
};

const middleTileFu: Record<GroupKind, number> = {
  チー: 0, ポン: 2, 暗刻: 4, 大明槓: 8, 加槓: 8, 暗槓: 16,
};

export function meldFu(kind: GroupKind, tiles: TileClass) {
  return middleTileFu[kind] * (tiles === "幺九牌" ? 2 : 1);
}

export function scoreFu(hand: Hand) {
  const lines: { label: string; fu: number }[] = [];
  function add(label: string, fu: number) { lines.push({ label, fu }); }
  if (hand.win === "七対子") {
    add("七対子（固定符）", 25);
    return { lines, raw: 25, total: 25 };
  }
  if (hand.groups.length + Number(hand.wait === "双碰") > 4) {
    throw new RangeError("双碰で完成する刻子を含め、面子は4組までです。");
  }
  const closed = hand.groups.every(g => g.kind === "暗槓" || g.kind === "暗刻");
  add("副底", 20);
  for (const { kind, tiles } of hand.groups) {
    if (kind === "チー") continue;
    add(tiles + "の" + kind, meldFu(kind, tiles));
  }
  const pairFu = hand.pair === "三元牌" ? 2 :
    2 * (Number(hand.pair === hand.round) + Number(hand.pair === hand.seat));
  if (pairFu) add("役牌の雀頭", pairFu);
  if (hand.wait === "双碰") {
    const base = hand.win === "ロン" ? 2 : 4;
    add("双碰で完成した" + (hand.win === "ロン" ? "明刻" : "暗刻"),
      base * (hand.winningClass === "幺九牌" ? 2 : 1));
  } else if (hand.wait !== "両面") add(hand.wait + "待ち", 2);
  const pinfu = closed && lines.length === 1;
  if (closed && hand.win === "ロン") add("門前ロン", 10);
  if (hand.win === "ツモ" && !pinfu) add("ツモ", 2);
  if (hand.win === "ツモ" && pinfu) add("平和ツモ（20符固定）", 0);
  if (!closed && hand.win === "ロン" && lines.length === 1) add("副露平和形のロン", 10);
  const raw = lines.reduce((n, line) => n + line.fu, 0);
  return { lines, raw, total: Math.ceil(raw / 10) * 10 };
}
