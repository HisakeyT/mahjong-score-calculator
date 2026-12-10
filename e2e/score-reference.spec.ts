import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
test("得点の基準列、親ツモ、満貫と符早見表の往復", async ({page}, info) => {
  await page.goto("./#score-reference");
  await page.reload();
  await expect(page.getByRole("row",{name:"4翻 7,700"})).toBeVisible();
  const dir=join("docs/screenshots",info.project.name);
  await mkdir(dir,{recursive:true});
  const path=join(dir,"score-reference.png");
  expect(await page.locator("html").evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
  await page.screenshot({path,fullPage:true});
  await info.attach("得点早見表",{path,contentType:"image/png"});
  await page.getByRole("button",{name:"親",exact:true}).click();
  await page.getByRole("button",{name:"ツモ",exact:true}).click();
  await expect(page.getByRole("row",{name:"4翻 3,900"})).toBeVisible();
  await page.getByLabel("符数").selectOption("20");
  await page.getByText("満貫以上の得点").click();
  await expect(page.getByRole("row",{name:"満貫 · 5翻 4,000"})).toBeVisible();
  await page.getByRole("link",{name:"符計算早見表"}).click();
  await expect(page.getByText("中張牌の明刻は2符")).toBeVisible();
});

test("ツモの支払い人数と受取合計を照合する", async ({ page }, info) => {
  await page.goto("./#score-reference");
  await page.getByRole("button", { name: "ツモ", exact: true }).click();
  await expect(page.getByRole("columnheader", { name: "子2人各" })).toBeVisible();
  await expect(page.getByRole("row", { name: "2翻 500 1,000 2,000", exact: true })).toBeVisible();
  const dir = join("docs/screenshots", info.project.name);
  await mkdir(dir, { recursive: true });
  await page.screenshot({ path: join(dir, "tsumo-payments.png"), fullPage: true });
  await page.getByRole("button", { name: "親", exact: true }).click();
  await expect(page.getByRole("columnheader", { name: "子3人各" })).toBeVisible();
  await expect(page.getByRole("row", { name: "2翻 1,000 3,000", exact: true })).toBeVisible();
});
