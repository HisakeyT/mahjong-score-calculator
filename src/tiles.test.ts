import { expect, it } from "vitest";
import { emptyTiles, validStock } from "./score";
import { insert, required } from "./tiles";
it("白は4枚使え、加槓は面子を増やさない", () => {
  const pon = { ...emptyTiles, melds: ["z555+"] };
  const kan = insert(pon, "z5", "加槓");
  if (typeof kan === "string") throw Error(kan);
  expect(required(kan)).toBe(required(pon));
  expect(kan.melds).toEqual(["z555+5"]);
  expect(pon.melds).toEqual(["z555+"]);
});
it("赤と通常五を合わせて4枚まで", () => {
  expect(validStock(["m5","m5","m5","m0"])).toBe(true);
  expect(validStock(["m5","m5","m5","m5"])).toBe(false);
  expect(validStock(["m0","m0"])).toBe(false);
});

it("任意の牌を置換・削除し、理牌後も和了牌を維持する", async () => {
  const {replaceTile, removeTile, sortHand} = await import("./tiles");
  const hand = {tiles:["s2","m1","p3"], melds:[], winner:2};
  const replaced = replaceTile(hand,1,"m9");
  if (typeof replaced === "string") throw Error(replaced);
  expect(replaced.tiles).toEqual(["s2","m9","p3"]);
  expect(hand.tiles[1]).toBe("m1");
  const sorted = sortHand(replaced);
  expect(sorted.tiles).toEqual(["m9","p3","s2"]);
  expect(sorted.winner).toBe(1);
  expect(removeTile(sorted,0).winner).toBe(0);
  expect(typeof replaceTile({tiles:["m1","m1","m1","m1","p2"],melds:[],winner:4},4,"m1")).toBe("string");
});
