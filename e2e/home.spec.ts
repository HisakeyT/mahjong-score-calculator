import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

test("公開用パスの初期画面を表示し、スマホ幅で撮影する", async ({ page }, testInfo) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1, name: "麻雀の点数計算" })).toBeVisible();
  await expect(page).toHaveTitle("麻雀の点数計算");
  expect(await page.locator("html").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);

  const directory = join("docs", "screenshots", testInfo.project.name);
  await mkdir(directory, { recursive: true });
  const path = join(directory, "home.png");
  await page.screenshot({ path, fullPage: true, animations: "disabled" });
  await testInfo.attach("初期画面", { path, contentType: "image/png" });
});
