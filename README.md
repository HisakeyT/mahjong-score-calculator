# 麻雀の点数計算

四人打ちリーチ麻雀の手牌から役・符・支払い額を求める、スマートフォン向けのReactアプリ。中級者向けの符計算ガイドを利用できます。[初版仕様](docs/spec.md)

## Dockerで開発

Docker Composeが使える環境で、リポジトリのルートから起動します。

```sh
docker compose up --build
```

[ローカルのアプリ](http://localhost:5173/mahjong-score-calculator/) を開きます。ソースを保存するとViteが画面を更新します。依存パッケージやパッチを変更した場合は同じコマンドで再ビルドしてください。

別ターミナルでの単体テストは `docker compose exec web npm test`、本番ビルドは `docker compose exec web npm run build`、停止は `docker compose down` です。

## Node.jsで開発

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

## 符だけ確認

手牌14枚を入力せず、和了方法・副露と暗槓・暗刻・雀頭・待ち形の順に選ぶと、加符の内訳を確認できます。幺九牌のポンを含むロンの実画面は [360px幅](docs/screenshots/mobile-360/fu-guide.png) と [390px幅](docs/screenshots/mobile-390/fu-guide.png) を参照してください。実装とレビューの順番は [進行表 #10](https://github.com/HisakeyT/mahjong-score-calculator/issues/10) にまとめています。

## 手牌から計算

萬・筒・索・字牌をタップして入力し、最後に和了牌を選びます。チーは先頭牌からプレビューして登録、ポンや暗槓はまとめて登録できます。加槓はポンを更新し、「1操作戻す」で元に戻せます。入力画面の実例は [360px](docs/screenshots/mobile-360/hand.png)・[390px](docs/screenshots/mobile-390/hand.png) を参照してください。

## 結果画面と公開

和了すると、本場を含む支払額・供託・役の説明が表示されます。符の内訳はタップで展開し、「手牌を訂正」から再計算できます。[360pxの結果例](docs/screenshots/mobile-360/result.png)・[390pxの結果例](docs/screenshots/mobile-390/result.png)

GitHub の Settings → Pages → Build and deployment で Source を GitHub Actions に設定します。個人所有の非公開リポジトリは GitHub Pro などの対応プランが必要です。[公式の利用条件](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

main にマージすると「Publish GitHub Pages」が単体テストと両モバイル幅のE2Eを通った dist を配信します。配信後はデプロイジョブが返した実URLを直接開き、再読み込み・牌表示・ツモの支払額を確認します。公開先と結果はActionsの同ワークフローから確認できます。

## 符計算早見表

「符計算早見表」を開くと、面子・雀頭・待ち・固定符を一覧できます。「計算に戻る」で入力を引き継ぎます。公開後は `/mahjong-score-calculator/#fu-reference` に直接アクセスできます。[360pxの早見表](docs/screenshots/mobile-360/fu-reference.png)・[390pxの早見表](docs/screenshots/mobile-390/fu-reference.png)

## モバイル早見表

計算画面から「符計算早見表」「得点早見表」を開けます。得点早見表は子の30符ロンから始まり、親子・ロン／ツモ・符数を切り替えられます。
