import { loadPonExample } from "./helpers";
import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

test("早見表を直接開いて再読込し、面子の符と例外を読める", async ({ page }, info) => {
  await page.goto("./#fu-reference");
  await page.reload();
  await expect(page.getByRole("heading",{level:1})).toHaveText("符計算早見表");
  await expect(page.getByRole("row",{name:/暗槓/}).getByRole("cell")).toHaveText(["16符","32符"]);
  await expect(page.getByText("七対子",{exact:true})).toBeVisible();
  expect(await page.locator("html").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  const dir = join("docs/screenshots", info.project.name);
  await mkdir(dir,{recursive:true});
  const path = join(dir,"fu-reference.png");
  await page.screenshot({path,fullPage:true});
  await info.attach("符計算早見表",{path,contentType:"image/png"});
});

test("計算中に早見表を開き、手牌を保って戻れる", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button",{name:"手牌から計算",exact:true}).click();
  await loadPonExample(page);
  await page.getByRole("link",{name:"符計算早見表"}).click();
  await page.goBack();
  await expect(page.getByText("あと0枚")).toBeVisible();
  await page.getByRole("link",{name:"符計算早見表"}).click();
  await page.getByRole("link",{name:"計算に戻る"}).click();
  await page.getByRole("button",{name:"ロン（相手の捨て牌）"}).click();
  await expect(page.getByRole("status")).toContainText("1,000点");
});
