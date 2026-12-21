import { defineConfig } from "@playwright/test";

const path = "/mahjong-score-calculator/";
const deployedURL = process.env.PAGES_TEST_URL;
const origin = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./e2e",
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: deployedURL ? deployedURL.replace(/\/?$/, "/") : origin + path,
    isMobile: true,
    hasTouch: true,
    locale: "ja-JP",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "mobile-360", use: { viewport: { width: 360, height: 800 } } },
    { name: "mobile-390", use: { viewport: { width: 390, height: 844 } } },
    { name: "desktop", testMatch: ["**/home.spec.ts","**/tile-art.spec.ts", "**/yaku-reference.spec.ts", "**/score-reference.spec.ts"], use: {
      viewport: { width: 1280, height: 900 }, isMobile: false, hasTouch: false,
    } },
  ],
  webServer: deployedURL ? undefined : {
    command: "npm run build && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort",
    url: origin + path,
  },
});
