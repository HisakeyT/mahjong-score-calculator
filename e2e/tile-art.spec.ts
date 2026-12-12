import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "手牌から計算", exact: true }).click();
});

test("37種類を表示し、筒子・索子と赤五を区別できる", async ({ page }, info) => {
  const pad = page.getByRole("group", { name: "牌選択" });
  const button = (name: string) => pad.getByRole("button", { name, exact: true });
  await expect(pad.getByRole("button")).toHaveCount(37);
  await expect(pad.locator("button > svg")).toHaveCount(37);
  await expect(button("一索").locator('[data-mark="bird"]')).toHaveCount(1);
  for (const [i, rank] of [..."一二三四五六七八九"].entries()) {
    await expect(button(rank + "筒").locator('[data-mark="circle"]')).toHaveCount(i + 1);
    if (i) await expect(button(rank + "索").locator('[data-mark="bamboo"]')).toHaveCount(i + 1);
  }
  const sevenDots = button("七筒").locator('[data-mark="circle"]');
  expect(await sevenDots.evaluateAll(marks => new Set(marks.map(mark => mark.getAttribute("color"))).size)).toBe(2);
  const sevenBamboos = button("七索").locator('[data-mark="bamboo"]');
  await expect(sevenBamboos.first()).toHaveAttribute("transform", "translate(24 12) rotate(0)");
  const topBambooColor = await sevenBamboos.first().getAttribute("color");
  const lowerBambooColor = await sevenBamboos.last().getAttribute("color");
  expect(topBambooColor).not.toBe(lowerBambooColor);
  await expect(button("八索").locator('[data-mark="bamboo"]:not([transform$="rotate(0)"])')).toHaveCount(4);
  for (const suit of "萬筒索") {
    await expect(button("五" + suit).locator('[data-mark="red-five"]')).toHaveCount(0);
    await expect(button("赤五" + suit).locator('[data-mark="red-five"]')).toBeVisible();
  }

  for (const suit of "萬筒索") {
    const boxes = await Promise.all([..."一二三四五六七八九"].map(rank => button(rank + suit).boundingBox()));
    const first = boxes[0]!;
    for (const box of boxes) {
      expect(box?.y).toBe(first.y);
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
  }

  await button("赤五萬").focus();
  await page.keyboard.press("Enter");
  await button("八索").click();
  const winner = page.getByRole("button", { name: "赤五萬を和了牌に指定" });
  await winner.focus();
  await page.keyboard.press("Space");
  await expect(winner).toHaveAttribute("aria-pressed", "true");
  await expect(winner.locator('[data-mark="selected"]')).toBeVisible();

  await page.getByText(/^局条件/).click();
  const indicator = page.getByRole("button", { name: "ドラ表示牌 一筒を削除" });
  await page.getByLabel("ドラ表示牌を追加", { exact: true }).selectOption("p1");
  await expect(indicator.locator("svg")).toBeVisible();
  await indicator.click();
  await expect(indicator).toHaveCount(0);
  await page.getByText(/^局条件/).click();

  await page.getByRole("button", { name: "ポン", exact: true }).click();
  await button("白").click();
  await expect(page.getByRole("group", { name: "ポン", exact: true }).locator('svg[data-sideways]')).toHaveCount(1);
  expect(await page.locator("html").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);

  const path = info.outputPath("svg-tiles.png");
  await page.screenshot({ path, fullPage: true });
  await info.attach("牌選択・手牌・副露", { path, contentType: "image/png" });
});

test("チー・槓の向きや選択不可を表示し、取り消せる", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const meld = (name: string) => page.getByRole("group", { name, exact: true });
  await button("チー").click();
  await expect(button("九萬")).toBeDisabled();
  await expect(button("九萬").locator('[data-mark="disabled"]')).toBeVisible();
  await button("九萬").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toContainText("数牌の一〜七");
  await button("四萬").click();
  await expect(button("四萬")).toHaveAttribute("aria-pressed", "true");
  await expect(meld("チー").getByRole("img", { name: "四萬" })).toHaveAttribute("data-sideways", "true");
  await button("チーを登録").click();

  await button("暗槓").click();
  await button("赤五索").click();
  await expect(meld("暗槓").getByRole("img", { name: "裏向きの牌" })).toHaveCount(2);
  await expect(meld("暗槓").getByRole("img", { name: "赤五索" })).toBeVisible();
  await button("大明槓").click();
  await button("九筒").click();
  await expect(meld("大明槓").locator('svg[data-sideways]')).toHaveCount(1);

  await button("ポン").click();
  await button("白").click();
  await button("加槓").click();
  await button("白").click();
  await expect(meld("加槓").locator('svg[data-sideways]')).toHaveCount(2);
  await button("1操作戻す").click();
  await expect(meld("加槓")).toHaveCount(0);
  await expect(meld("ポン").getByRole("img", { name: "白", exact: true })).toHaveCount(3);
});
