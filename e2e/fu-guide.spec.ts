import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

test("白ポンの符計算から七対子に訂正できる", async ({ page }, info) => {
  await page.goto("./");
  for (const name of ["符だけ確認", "ロン", "ポン", "幺九牌", "次へ", "なし", "数牌", "両面"]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  const result = page.getByRole("region", { name: "計算結果" });
  await expect(result).toContainText("24符を切り上げて30符");
  expect(await page.locator("html").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  const directory = join("docs", "screenshots", info.project.name);
  await mkdir(directory, { recursive: true });
  const path = join(directory, "fu-guide.png");
  await page.screenshot({ path, fullPage: true });
  await info.attach("符の内訳", { path, contentType: "image/png" });
  await page.getByRole("button", { name: /和了方法は？/ }).click();
  await page.getByRole("button", { name: "七対子", exact: true }).click();
  await expect(result).toContainText("25符");
  await expect(result).not.toContainText("ポン");
});
