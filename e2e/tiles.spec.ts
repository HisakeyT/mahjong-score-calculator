import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

test("白のポン・加槓・取り消しを経て手牌を完成させる", async ({page}, info) => {
  await page.goto("./");
  const tap = (name: string) => page.getByRole("button",{name,exact:true}).click();
  for (const name of ["手牌から計算","ポン","白","加槓","白","1操作戻す",
    "二萬","三萬","四萬","三筒","四筒","五筒","六索","七索","五萬","五萬","八索"]) await tap(name);
  await expect(page.getByText("あと0枚")).toBeVisible();
  const dir = join("docs/screenshots",info.project.name);
  await mkdir(dir,{recursive:true});
  const path = join(dir,"hand.png");
  await page.screenshot({path,fullPage:true});
  await info.attach("手牌入力",{path,contentType:"image/png"});
  await tap("ロン（相手の捨て牌）");
  await expect(page.getByRole("status")).toContainText("1,000点");
});
