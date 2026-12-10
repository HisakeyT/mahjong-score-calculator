import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { App } from "./App";

it("トップ画面に日本語の見出しを表示する", () => {
  expect(renderToStaticMarkup(<App />)).toContain("<h1>麻雀の点数計算</h1>");
});
