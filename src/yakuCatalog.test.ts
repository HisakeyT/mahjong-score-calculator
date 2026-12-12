import { expect, it } from "vitest";
import { calculate, meldTiles, validStock, type Win } from "./score";
import { referenceYaku } from "./yakuCatalog";

const cases = [
  ["平和", "ロン", "p8"],
  ["混全帯幺九", "ロン", "z2"],
  ["七対子", "ロン", "z5"],
  ["混一色", "ロン", "z1"],
  ["純全帯幺九", "ロン", "m9"],
  ["清一色", "ロン", "p8"],
  ["国士無双", "ロン", "z7"],
  ["四暗刻", "ツモ", "s9"],
  ["九蓮宝燈", "ロン", "m1"],
] as const satisfies readonly [keyof typeof referenceYaku, Win, string][];

it.each(cases)("%sの和了形は、掲載した和了牌で成立する", (name, win, winning) => {
  const example = referenceYaku[name].example!;
  expect(example.kind).toBe("和了形");
  const tiles = example.groups.split(" ").flatMap(meldTiles);
  const result = calculate({ tiles, melds: [], winner: tiles.lastIndexOf(winning) }, win);
  expect(result).toMatchObject({
    ok: true,
    yaku: expect.arrayContaining([{ name, fanshu: referenceYaku[name].closed === "役満" ? "*" : referenceYaku[name].closed }]),
  });
});

it.each([
  ["国士無双十三面", "m19 p19 s19 z1234567"],
  ["純正九蓮宝燈", "m123456789"],
] as const)("%sの和了前の形は、すべての待ち牌でダブル役満になる", (name, waits) => {
  const hand = referenceYaku[name].example!;
  expect(hand.kind).toBe("和了形");
  expect(referenceYaku[name].closed).toBe("ダブル役満");
  for (const winning of waits.split(" ").flatMap(meldTiles)) {
    const base = hand.groups.split(" ").flatMap(meldTiles);
    base.splice(base.indexOf(name === "国士無双十三面" ? "z1" : "m5"), 1);
    const tiles = [...base, winning];
    expect(calculate({ tiles, melds: [], winner: tiles.length - 1 }, "ロン")).toMatchObject({
      ok: true, yaku: expect.arrayContaining([{ name, fanshu: "**" }]),
    });
  }
});

it.each([
  ["三色同順", "m23499 p234 s234678", "m2-34", "s8"],
  ["一気通貫", "m123456789 p234 s77", "m1-23", "p4"],
  ["混一色", "p123456789 z55511", "z555+", "z1"],
  ["清一色", "p12323456778988", "p1-23", "p9"],
  ["断幺九", "m23455 p345 s234678", "m2-34", "s4"],
] as const)("%sの門前・副露の翻数が採点結果と一致する", (name, groups, meld, winning) => {
  const hand = groups.split(" ").flatMap(meldTiles);
  const openHand = [...hand];
  for (const tile of meldTiles(meld)) openHand.splice(openHand.indexOf(tile), 1);
  for (const [tiles, melds, fanshu] of [
    [hand, [], referenceYaku[name].closed],
    [openHand, [meld], referenceYaku[name].open],
  ] as const) {
    const result = calculate({ tiles, melds: [...melds], winner: tiles.lastIndexOf(winning) }, "ロン");
    expect(result).toMatchObject({ ok: true, yaku: expect.arrayContaining([{ name, fanshu }]) });
  }
});

it("牌の図示は実際に使える牌と枚数で構成される", () => {
  for (const [name, { example }] of Object.entries(referenceYaku)) {
    expect(example.kind, name).toBe("和了形");
    const groups = example.groups.split(" ").map(meldTiles);
    const tiles = groups.flat();
    expect(validStock(tiles), name).toBe(true);
    expect(tiles.length - groups.filter(group => group.length === 4 && new Set(group).size === 1).length, name).toBe(14);
    expect(/[ぁ-ゖ]/.test(referenceYaku[name as keyof typeof referenceYaku].kana), name).toBe(false);
  }
});
