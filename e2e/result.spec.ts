import { loadPonExample } from "./helpers";
import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

test("役と符を確認して、手牌を維持したまま本場を訂正する", async ({page},info) => {
  await page.goto("./");
  const tap = (name:string) => page.getByRole("button",{name,exact:true}).click();
  await tap("手牌から計算");
  await loadPonExample(page);
  await tap("ロン（相手の捨て牌）");
  await expect(page.getByText("捨てた人から 1,000点")).toBeVisible();
  await expect(page.getByText("白を3枚以上そろえました。ポンでも成立します。")).toBeVisible();
  await page.getByText("30符の内訳を見る").click();
  await expect(page.getByText("24符を切り上げて30符")).toBeVisible();
  const dir = join("docs/screenshots",info.project.name);
  await mkdir(dir,{recursive:true});
  const path = join(dir,"result.png");
  await page.screenshot({path,fullPage:true});
  await info.attach("白ポンの点数と根拠",{path,contentType:"image/png"});
  await tap("‹ 手牌を訂正");
  await page.getByText(/^局条件/).click();
  await page.getByLabel("本場",{exact:true}).fill("1");
  await page.getByLabel("供託棒",{exact:true}).fill("2");
  await tap("ロン（相手の捨て牌）");
  await expect(page.getByText("捨てた人から 1,300点")).toBeVisible();
  await expect(page.getByText(/供託棒から別に受け取り.*2,000点/)).toBeVisible();
});
