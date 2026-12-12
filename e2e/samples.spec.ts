import { expect, test } from "@playwright/test";

for (const [label, yaku] of [["順子系・平和", "平和"], ["刻子系・対々和", "対々和"], ["特殊形・七対子", "七対子"]]) {
  test(label + "を読み込んで計算する", async ({ page }) => {
    await page.goto("./#calculator");
    await page.getByRole("button", { name: "手牌から計算", exact: true }).click();
    await page.getByRole("button", { name: label, exact: true }).click();
    await expect(page.getByText("あと0枚")).toBeVisible();
    expect(await page.locator("html").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.getByRole("button", { name: "ロン（相手の捨て牌）" }).click();
    await expect(page.getByRole("status")).toBeVisible();
    await expect(page.getByText(yaku, { exact: true })).toBeVisible();
  });
}
