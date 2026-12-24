import { loadPonExample } from "./helpers";
import { expect, test } from "@playwright/test";

test("公開パスを直接開き、再読み込みして牌・採点を確認できる", async ({page}) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  const first = await page.goto("./");
  expect(first?.ok()).toBe(true);
  await expect(page.getByRole("heading", {name:"麻雀の点数計算", level: 1})).toBeVisible();
  expect((await page.reload())?.ok()).toBe(true);
  const tap = (name:string) => page.getByRole("button",{name,exact:true}).click();
  await tap("手牌から計算");
  await expect(page.getByRole("button",{name:"赤五筒",exact:true}).locator('svg [data-mark="red-five"]')).toBeVisible();
  await loadPonExample(page);
  await tap("ツモ（自分で引いた）");
  await expect(page.getByText("東家（親）から 500点")).toBeVisible();
  await expect(page.getByText("西家（子）から 300点")).toBeVisible();
  await expect(page.getByText("北家（子）から 300点")).toBeVisible();
  expect(await page.locator("html").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test("公開パスから役一覧表を直接開いて牌の図を表示できる", async ({ page }) => {
  expect((await page.goto("./#yaku-reference"))?.ok()).toBe(true);
  expect((await page.reload())?.ok()).toBe(true);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("役一覧表");
  await page.getByRole("button", { name: "2翻", exact: true }).click();
  const sanshoku = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: /^三色同順/ }) });
  await expect(sanshoku.getByRole("img", { name: "二筒" })).toBeVisible();
});

test("JavaScriptなしで共有メタデータとアイコン画像を取得できる", async ({ request }) => {
  const response = await request.get("./");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  const publicUrl = "https://hisakeyt.github.io/mahjong-score-calculator/";
  for (const tag of [
    '<meta property="og:title" content="麻雀の点数計算"',
    '<meta property="og:url" content="' + publicUrl + '"',
    '<meta property="og:image" content="' + publicUrl + 'ogp.png"',
    '<meta property="og:image:width" content="1200"',
    '<meta property="og:image:height" content="630"',
    '<meta name="twitter:card" content="summary_large_image"',
    '<meta name="twitter:image" content="' + publicUrl + 'ogp.png"',
  ]) {
    expect(html).toContain(tag);
  }

  for (const [file, type] of [
    ["favicon.ico", /image\/(?:x-icon|vnd\.microsoft\.icon|ico)/],
    ["favicon.svg", /image\/svg\+xml/],
    ["apple-touch-icon.png", /image\/png/],
    ["ogp.png", /image\/png/],
  ] as const) {
    if (file !== "ogp.png") {
      expect(html).toContain('href="/mahjong-score-calculator/' + file + '"');
    }
    const image = await request.get("./" + file);
    expect(image.ok()).toBe(true);
    expect(image.headers()["content-type"]).toMatch(type);
    if (file.endsWith(".png")) {
      const bytes = await image.body();
      expect(bytes.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
      const [width, height] = file === "ogp.png" ? [1200, 630] : [180, 180];
      expect(bytes.readUInt32BE(16)).toBe(width);
      expect(bytes.readUInt32BE(20)).toBe(height);
    }
  }
});
