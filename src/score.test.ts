import { expect, it } from "vitest";
import { calculate, defaultConditions, type Win } from "./score";
const tiles = (s: string) => (s.match(/[mpsz]\d+/g) ?? []).flatMap(g => [...g.slice(1)].map(n => g[0] + n));
it.each([
  ["白ポン", "m23455p345s678", ["z555+"], "ロン", 30, 1, 1000],
  ["平和ツモ", "m123456p23499s678", [], "ツモ", 20, 2, 1500],
  ["七対子", "m1199p2299s3377z44", [], "ロン", 25, 2, 1600],
  ["暗槓と門前ロン", "m123p234s777z55", ["z6666"], "ロン", 70, 1, 2300],
  ["双碰ロン", "m234p345s6688s8", ["z555+"], "ロン", 30, 1, 1000],
  ["二盃口と七対子の多義形", "m112233p445566z77", [], "ロン", 40, 3, 5200],
] as const)("%s", (_, str, melds, method, fu, han, points) => {
  const list = tiles(str);
  const r = calculate({ tiles: list, melds: [...melds], winner: list.length - 1 }, method as Win);
  expect(r).toMatchObject({ ok: true, breakdown: { total: fu }, han, basePoints: points });
});
it("ドラだけでは役なし", () => {
  const list = tiles("p12355s678m789");
  expect(calculate({tiles: list, melds:["m2-34"], winner:10}, "ロン", {...defaultConditions, dora:["p4"]})).toMatchObject({ok:false,message:expect.stringContaining("役がありません")});
});

it("親ツモと子ツモで支払いを分け、本場と供託を区別する", () => {
  const hand = tiles("m123456p23499s678");
  const h = { tiles: hand, melds: [], winner: hand.length - 1 };
  expect(calculate(h, "ツモ", {...defaultConditions,honba:1,sticks:2})).toMatchObject({
    payments:[800,0,500,500], deposits:2000, basePoints:1500,
  });
  expect(calculate(h, "ツモ", {...defaultConditions,seat:0})).toMatchObject({
    payments:[0,700,700,700],
  });
});
