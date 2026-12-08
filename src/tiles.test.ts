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
