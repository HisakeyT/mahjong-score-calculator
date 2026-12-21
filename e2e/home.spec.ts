import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

test("公開用パスの初期画面を表示し、スマホ幅で撮影する", async ({ page }, testInfo) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1, name: "麻雀の点数計算" })).toBeVisible();
  await expect(page).toHaveTitle("麻雀の点数計算");
  expect(await page.locator("html").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);

  const directory = join("docs", "screenshots", "issue-28");
  await mkdir(directory, { recursive: true });
  const path = join(directory, `${testInfo.project.name}.png`);
  await page.screenshot({ path, fullPage: true, animations: "disabled" });
  await testInfo.attach("初期画面", { path, contentType: "image/png" });
});

test("目的別カード・使い方ガイドから既存機能へ進める", async ({ page }) => {
  await page.goto("./");
  const home = page.getByRole("main");
  await expect(home.getByText("麻雀の点数計算を、")).toBeVisible();
  const guide = home.locator("details");
  await guide.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(guide.getByText("3,900点", { exact: true })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(guide.getByText("3,900点", { exact: true })).toBeHidden();
  for (const name of ["符計算早見表", "得点早見表", "役一覧表"]) {
    await home.getByRole("link", { name, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await page.goBack();
  }
  await home.getByRole("button", { name: "符だけ確認", exact: true }).click();
  await expect(page.getByRole("heading", { name: "和了方法は？" })).toBeVisible();
  await page.getByRole("button", { name: "‹ モード選択" }).click();
  await page.getByRole("button", { name: "手牌から計算", exact: true }).click();
  await expect(page.getByRole("button", { name: "一萬", exact: true })).toBeVisible();
});

test("スマホ下部ナビの全項目・選択状態・余白を確認する", async ({ page }, info) => {
  test.skip(info.project.name === "desktop", "スマホ専用ナビ");
  for (const width of [320, 360, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("./");
    const nav = page.getByRole("navigation", { name: "メインナビゲーション" });
    for (const [label, heading] of [["点数計算", "手牌から計算"], ["符計算", "麻雀の点数計算"], ["得点表", "得点早見表"], ["役一覧", "役一覧表"], ["ホーム", "麻雀の点数計算"]]) {
      const link = nav.getByRole("link", { name: label, exact: true });
      await link.click();
      await expect(link).toHaveAttribute("aria-current", "page");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
      expect(await page.locator("html").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      const main = await page.getByRole("main").boundingBox();
      const bottom = await nav.boundingBox();
      expect(main!.y + main!.height).toBeLessThanOrEqual(bottom!.y);
    }
  }
});

test("計算モードへ直接アクセス・再読み込みし、符の入力を早見表の往復後も保つ", async ({ page }) => {
  await page.goto("./#hand");
  await page.reload();
  await expect(page.getByRole("button", { name: "一萬", exact: true })).toBeVisible();
  await page.goto("./#fu");
  await page.reload();
  await page.getByRole("button", { name: "七対子", exact: true }).click();
  await expect(page.getByRole("region", { name: "計算結果" })).toContainText("25符");
  await page.evaluate(() => { location.hash = "fu-reference"; });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("符計算早見表");
  await page.getByRole("link", { name: "計算に戻る" }).click();
  await expect(page.getByRole("region", { name: "計算結果" })).toContainText("25符");
});
