import { describe, expect, it } from "vitest";
import { initialHand, scoreFu, type Hand } from "./fu";

describe("符計算", () => {
  const cases: [string, Partial<Hand>, number, number][] = [
    ["白のポン", { groups: [{ kind: "ポン", tiles: "幺九牌" }] }, 24, 30],
    ["七対子", { win: "七対子" }, 25, 25],
    ["平和ツモ", { win: "ツモ" }, 20, 20],
    ["副露平和形ロン", { groups: [{ kind: "チー", tiles: "中張牌" }] }, 30, 30],
    ["双碰ロン", { wait: "双碰", winningClass: "幺九牌" }, 34, 40],
    ["双碰ツモ", { win: "ツモ", wait: "双碰", winningClass: "幺九牌" }, 30, 30],
    ["暗槓の門前ロン", { groups: [{ kind: "暗槓", tiles: "幺九牌" }] }, 62, 70],
    ["連風牌の雀頭", { pair: "東", seat: "東", wait: "単騎" }, 36, 40],
  ];
  it.each(cases)("%s", (_, patch, raw, total) => {
    expect(scoreFu({ ...initialHand, ...patch })).toMatchObject({ raw, total });
  });
});
