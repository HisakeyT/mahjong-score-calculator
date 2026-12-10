import core from "@kobalab/majiang-core";
import { initialHand, scoreFu, type Hand } from "./fu";

export const winds = ["東", "南", "西", "北"] as const;
export type Win = "ロン" | "ツモ";
/** tiles includes the winning tile. Melds use the core's canonical suit+digits notation. */
export interface Tiles { tiles: string[]; melds: string[]; winner: number }
export const emptyTiles: Tiles = { tiles: [], melds: [], winner: -1 };
export interface Conditions {
  round: number; seat: number; honba: number; sticks: number;
  riichi: number; ippatsu: boolean; special: "" | "海底" | "嶺上" | "槍槓" | "第一ツモ";
  dora: string[]; ura: string[];
}
export const defaultConditions: Conditions = {
  round: 0, seat: 1, honba: 0, sticks: 0, riichi: 0, ippatsu: false, special: "", dora: [], ura: [],
};
export const isClosed = (melds: string[]) => melds.every(m => !/[+=-]/.test(m));
export const meldTiles = (meld: string) => [...meld.slice(1)].filter(d => /\d/.test(d)).map(d => meld[0] + d);
export function validStock(tiles: string[]) {
  const counts = new Map<string, number>();
  const reds = new Set<string>();
  for (const tile of tiles) {
    if (!/^(?:[mps][0-9]|z[1-7])$/.test(tile)) return false;
    if (tile.endsWith("0")) {
      if (reds.has(tile)) return false;
      reds.add(tile);
    }
    const key = tile.replace("0", "5");
    const count = (counts.get(key) ?? 0) + 1;
    if (count > 4 || (tile[0] !== "z" && tile.endsWith("5") && tiles.filter(t => t === tile).length > 3)) return false;
    counts.set(key, count);
  }
  return true;
}

function explain(shape: string[], win: Win, c: Conditions) {
  const hand: Hand = { ...initialHand, groups: [], win, round: winds[c.round], seat: winds[c.seat] };
  if (shape.length === 7) return scoreFu({ ...hand, win: "七対子" });
  const [pair, ...groups] = shape;
  if (pair[0] === "z") hand.pair = winds[Number(pair[1]) - 1] ?? "三元牌";
  if (pair.includes("!")) hand.wait = "単騎";
  for (const group of groups) {
    const digits = group.slice(1).replace(/\D/g, "");
    const tiles = /[z19]/.test(group) ? "幺九牌" : "中張牌";
    const open = /[+=-](?![!])/.test(group);
    if (digits[0] === digits[1]) {
      if (group.includes("!")) { hand.wait = "双碰"; hand.winningClass = tiles; }
      else if (digits.length === 4) hand.groups.push({ kind: open ? "大明槓" : "暗槓", tiles });
      else hand.groups.push({ kind: open ? "ポン" : "暗刻", tiles });
    } else {
      if (open) hand.groups.push({ kind: "チー", tiles });
      if (group.includes("!")) {
        const position = group.slice(1, group.indexOf("!")).replace(/\D/g, "").length;
        if (position === 2) hand.wait = "嵌張";
        if ((digits === "123" && position === 3) || (digits === "789" && position === 1)) hand.wait = "辺張";
      }
    }
  }
  return scoreFu(hand);
}

export function calculate(h: Tiles, win: Win, c = defaultConditions) {
  const error = (message: string) => ({ ok: false as const, message });
  if (h.tiles.length + h.melds.length * 3 !== 14) return error("手牌と副露を合わせて必要枚数を入力してください。");
  if (!h.tiles[h.winner]) return error("和了牌を選んでください。");
  if (h.melds.length > 4 || h.melds.some(m => !core.Shoupai.valid_mianzi(m))) return error("副露の組を確認してください。");
  if (!validStock([...h.tiles, ...h.melds.flatMap(meldTiles), ...c.dora, ...c.ura])) return error("手牌と表示牌の枚数を確認してください。");
  if (c.riichi && !isClosed(h.melds)) return error("副露した手ではリーチできません。");
  if (!c.riichi && (c.ippatsu || c.ura.length)) return error("一発・裏ドラにはリーチが必要です。");
  if (c.special === "嶺上" && (win !== "ツモ" || !h.melds.some(m => meldTiles(m).length === 4))) return error("嶺上開花には槓とツモが必要です。");
  if (c.special === "槍槓" && win !== "ロン") return error("槍槓はロンで指定してください。");
  if (c.special === "第一ツモ" && (win !== "ツモ" || h.melds.length || c.riichi)) return error("天和・地和は鳴きやリーチのない第一ツモです。");
  if (c.ippatsu && c.special === "嶺上") return error("槓の後に一発は成立しません。");
  const winning = h.tiles[h.winner];
  const rest = h.tiles.filter((_, i) => i !== h.winner);
  const hand = core.Shoupai.fromString([rest.join(""), ...h.melds].join(","));
  if (win === "ツモ") hand.zimo(winning);
  const params = core.Util.hule_param({
    zhuangfeng: c.round, menfeng: c.seat, changbang: c.honba, lizhibang: c.sticks,
    lizhi: c.riichi, yifa: c.ippatsu, baopai: c.dora, fubaopai: c.ura,
    lingshang: c.special === "嶺上", qianggang: c.special === "槍槓",
    haidi: c.special === "海底" ? (win === "ツモ" ? 1 : 2) : 0,
    tianhu: c.special === "第一ツモ" ? (c.seat === 0 ? 1 : 2) : 0,
  });
  const r = core.Util.hule(hand, win === "ロン" ? winning + "+" : null, params);
  if (!r) return error("和了形になっていません。牌の組み合わせを確認してください。");
  if (!r.hupai || !r.fenpei) return error("役がありません。ドラだけではあがれません。");
  const breakdown = r.fu ? explain(r.mianzi, win, c) : null;
  if (breakdown && breakdown.total !== r.fu) throw new Error("符明細と合計の不一致");
  return { ok: true as const, yaku: r.hupai, han: r.fanshu, yakuman: r.damanguan,
    breakdown, basePoints: r.defen, deposits: c.sticks * 1000,
    payments: r.hupai.some(y => y.baojia) ? null : r.fenpei.map(n => Math.max(0, -n)) };
}
