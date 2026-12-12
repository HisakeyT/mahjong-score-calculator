import { expect, test } from "@playwright/test";

test("公開パスを直接開き、再読み込みして牌・採点を確認できる", async ({page}) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  const first = await page.goto("./");
  expect(first?.ok()).toBe(true);
  await expect(page.getByRole("heading", {name:"麻雀の点数計算"})).toBeVisible();
  expect((await page.reload())?.ok()).toBe(true);
  const tap = (name:string) => page.getByRole("button",{name,exact:true}).click();
  await tap("手牌から計算");
  await expect(page.getByRole("button",{name:"赤五筒",exact:true}).locator('svg [data-mark="red-five"]')).toBeVisible();
  await tap("白ポンの例");
  await tap("ツモ（自分で引いた）");
  await expect(page.getByText("東家（親）から 500点")).toBeVisible();
  await expect(page.getByText("西家（子）から 300点")).toBeVisible();
  await expect(page.getByText("北家（子）から 300点")).toBeVisible();
  expect(await page.locator("html").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(errors).toEqual([]);
});
