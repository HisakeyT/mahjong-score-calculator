import type { Page } from "@playwright/test";

// Existing scoring regressions use a fixed open hand independently of UI samples.
export async function loadPonExample(page: Page) {
  const tap = (name: string) => page.getByRole("button", { name, exact: true }).click();
  await tap("ポン");
  await tap("白");
  await tap("手牌");
  for (const tile of ["二萬", "三萬", "四萬", "三筒", "四筒", "五筒", "六索", "七索", "五萬", "五萬", "八索"]) {
    await tap(tile);
  }
}
