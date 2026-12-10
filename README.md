# 麻雀の点数計算

四人打ちリーチ麻雀の手牌から役・符・支払い額を求める、スマートフォン向けのReactアプリ。現在は初期画面と開発基盤を実装しています。[初版仕様](docs/spec.md)

## 開発

Node.js 24系とnpmを使用します。リポジトリのルートで実行してください。

```sh
npm ci
npm run dev
```

ブラウザで http://localhost:5173/mahjong-score-calculator/ を開きます。ポートが使用中の場合はViteが表示したURLを使用してください。

| コマンド | 用途 |
|---|---|
| `npm run typecheck` | TypeScriptの型検査 |
| `npm test` | Vitestを1回実行 |
| `npm run build` | 型検査と本番用ファイルの生成（distディレクトリ） |
| `npm run preview` | ビルド済みファイルをローカルで確認 |

公開時に使用するパスは `/mahjong-score-calculator/` です。

## モバイルE2Eとスクリーンショット

Playwrightが本番ビルドを起動し、Chromiumで初期画面の見出し・タイトル・横スクロールの有無を検証します。実画面のPNGは [360×800](docs/screenshots/mobile-360/home.png) と [390×844](docs/screenshots/mobile-390/home.png) で確認できます。

```sh
npm ci
npx playwright install --with-deps chromium --only-shell
npm run e2e
npm run e2e:report
```

E2Eを実行すると画像が更新されます。画面を変更したときは対応するPNGの差分を確認してください。テストは `e2e/` 配下に置きます。PRのActionsでは `mobile-e2e` をダウンロードし、展開した `playwright-report/index.html` から各端末幅の画像と、失敗時のトレースを確認できます。
