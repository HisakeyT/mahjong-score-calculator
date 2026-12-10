import { expect,it } from "vitest";
import { referencePayments as points } from "./referenceScore";

it("30符の基準列・等価な60符・切り上げ満貫なし",()=>{
  expect([1,2,3,4].map(h=>points(30,h,"子","ロン")?.[0])).toEqual([1000,2000,3900,7700]);
  expect(points(60,1,"子","ツモ")).toEqual(points(30,2,"子","ツモ"));
  expect(points(30,4,"親","ロン")).toEqual([11600]);
});
it("各家の支払いを別々に丸める",()=>{
  expect(points(30,3,"子","ツモ")).toEqual([1000,2000]);
  expect(points(30,3,"親","ツモ")).toEqual([2000]);
});
it("20符・七対子の不成立条件と満貫以上",()=>{
  expect(points(110,1,"子","ツモ")).toBeNull();
  expect(points(20,3,"子","ロン")).toBeNull();
  expect(points(25,2,"子","ツモ")).toBeNull();
  expect(points(25,2,"子","ロン")).toEqual([1600]);
  expect(points(70,3,"子","ツモ")).toEqual([2000,4000]);
  expect(points(30,13,"親","ロン")).toEqual([48000]);
});
