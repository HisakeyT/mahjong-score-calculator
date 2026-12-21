import { loadPonExample } from "./helpers";
import { expect, test } from "@playwright/test";

test("早見表を往復しても、入力した手牌で点数を計算できる", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "手牌から計算", exact: true }).click();
  await loadPonExample(page);
  await page.getByRole("link", { name: /^役一覧(表)?$/ }).click();
  await expect(page).toHaveURL(/#yaku-reference$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();

  for (const name of ["符計算早見表", "得点早見表"]) {
    await page.getByRole("link", { name }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await page.getByRole("link", { name: "役一覧表" }).click();
  }

  await page.getByRole("link", { name: "計算に戻る" }).click();
  await expect(page.getByRole("link", { name: /^役一覧(表)?$/ })).toBeFocused();
  await page.getByRole("button", { name: "ロン（相手の捨て牌）" }).click();
  await expect(page.getByRole("status")).toContainText("1,000点");
});

test("直接アクセス・再読み込みで役と牌の例を確認して絞り込める", async ({ page }, info) => {
  await page.goto("./#yaku-reference");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("役一覧表");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["1翻役", "2翻役", "3翻役", "6翻役", "役満"]);
  const cards = page.getByRole("listitem");
  const card = (name: RegExp) => cards.filter({ has: page.getByRole("heading", { name }) });
  const filter = (name: string) => page.getByRole("button", { name, exact: true });
  const noOverflow = async () => {
    expect(await page.locator("html").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  };
  await expect(cards).toHaveCount(41);
  await expect(card(/^平和/).getByText("門前限定")).toBeVisible();
  await expect(card(/^平和/).getByText("和了形", { exact: true })).toBeVisible();
  await expect(card(/^平和/).getByRole("img")).toHaveCount(14);
  await expect(card(/^断幺九/).getByText("1翻", { exact: true })).toHaveCount(2);
  await noOverflow();
  const allPath = info.outputPath("yaku-reference.png");
  await page.screenshot({ path: allPath });
  await info.attach("役一覧表", { path: allPath, contentType: "image/png" });

  for (const name of ["1翻", "2翻", "3翻", "6翻", "役満"]) {
    await filter(name).click();
    await expect(filter(name)).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("heading", { level: 2 })).toHaveText([name === "役満" ? name : name + "役"]);
  }
  await expect(card(/^大四喜/).getByText("ダブル役満")).toHaveCount(2);
  await expect(card(/^国士無双十三面/).getByText("和了形")).toBeVisible();

  await filter("2翻").click();
  const sanshoku = card(/^三色同順/);
  await expect(sanshoku.getByText("2翻", { exact: true })).toBeVisible();
  await expect(sanshoku.getByText("1翻", { exact: true })).toBeVisible();
  await expect(sanshoku.getByText("食い下がり")).toBeVisible();
  await expect(sanshoku.getByText("和了形")).toBeVisible();
  await expect(sanshoku.getByRole("img")).toHaveCount(14);
  await expect(sanshoku.getByRole("img", { name: "二萬" })).toBeVisible();
  await expect(sanshoku.getByRole("img", { name: "二筒" })).toBeVisible();
  await expect(sanshoku.getByRole("img", { name: "二索" })).toBeVisible();
  await noOverflow();
  const filteredPath = info.outputPath("yaku-reference-2han.png");
  await page.screenshot({ path: filteredPath });
  await info.attach("役一覧表の2翻フィルター", { path: filteredPath, contentType: "image/png" });

  await filter("門前限定").click();
  await expect(card(/^三色同順/)).toHaveCount(0);
  await expect(card(/^七対子/)).toBeVisible();
  await filter("副露可能").click();
  await expect(card(/^七対子/)).toHaveCount(0);
  await expect(card(/^三色同順/)).toBeVisible();
  await page.getByLabel("役の特徴").selectOption("染め手系");
  await expect(cards).toHaveCount(4);
  await expect(card(/^清一色/).getByText("5翻", { exact: true })).toBeVisible();

  await filter("門前限定").click();
  await expect(page.getByText("条件に合う役はありません。")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("0件");
});
