import { loadPonExample } from "./helpers";
import { expect, test } from "@playwright/test";

test("局条件を変更して白ポンを親で計算し、次の手牌に局を引き継ぐ", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", {name:"手牌から計算", exact:true}).click();
  await page.getByText(/^局条件/).click();
  await page.getByLabel("自風", {exact:true}).selectOption("0");
  await page.getByLabel("ドラ表示牌を追加", {exact:true}).selectOption("p1");
  await loadPonExample(page);
  await expect(page.getByLabel("リーチ",{exact:true})).toHaveCount(0);
  await page.getByRole("button",{name:"ロン（相手の捨て牌）"}).click();
  await expect(page.getByRole("status")).toContainText("1,500点");
  await page.getByRole("button",{name:"新しい手牌"}).click();
  await page.getByText(/^局条件/).click();
  await expect(page.getByLabel("自風",{exact:true})).toHaveValue("0");
  await expect(page.getByRole("button",{name:"ドラ表示牌 一筒を削除"})).toHaveCount(0);
});
