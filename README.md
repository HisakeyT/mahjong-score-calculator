# 麻雀の点数計算

## アプリ紹介

四人打ちリーチ麻雀の手牌から役・符・支払い額を求める、ブラウザーで使えるスマートフォン向けのReactアプリです。
手牌からの点数計算に加え、符だけを確認するガイドや、対局中に参照できる早見表を利用できます。

**[アプリを開く](https://hisakeyt.github.io/mahjong-score-calculator/)**

### 主な機能

- 萬・筒・索・字牌をタップして入力し、ロン／ツモの点数を計算。
- チー・ポン・暗槓・加槓の登録と、「1操作戻す」による取り消し。
- 本場を含む支払額、供託、役の説明、符の内訳の表示。
- 手牌14枚を入力せず、面子・雀頭・待ち形などから符を確認するガイド。
- 符計算・得点・役の早見表。得点早見表では親子・ロン／ツモ・符数を切り替え可能。

<details>
<summary>モバイル画面を見る</summary>

<img src="docs/screenshots/mobile-390/home.png" alt="麻雀の点数計算のホーム画面" width="390" />
<img src="docs/screenshots/mobile-390/result.png" alt="支払額・役・符を表示する計算結果画面" width="390" />

</details>

### 使い方

1. 「手牌から計算」を開き、牌をタップして手牌を入力します。
2. 副露がある場合はチー・ポン・槓を登録し、和了牌と場風・自風などの条件を確認します。
3. ロン／ツモを選び、支払額・役・符の内訳を確認します。
4. 入力を直す場合は「手牌を訂正」から戻り、再計算します。

### 符だけ確認

手牌14枚を入力せず、和了方法・副露と暗槓・暗刻・雀頭・待ち形の順に選ぶと、加符の内訳を確認できます。幺九牌のポンを含むロンの実画面は [360px幅](docs/screenshots/mobile-360/fu-guide.png) と [390px幅](docs/screenshots/mobile-390/fu-guide.png) を参照してください。

### 手牌から計算

萬・筒・索・字牌をタップして入力し、最後に和了牌を選びます。チーは先頭牌からプレビューして登録、ポンや暗槓はまとめて登録できます。加槓はポンを更新し、「1操作戻す」で元に戻せます。入力画面の実例は [360px](docs/screenshots/mobile-360/hand.png)・[390px](docs/screenshots/mobile-390/hand.png) を参照してください。

### 結果画面

和了すると、本場を含む支払額・供託・役の説明が表示されます。符の内訳はタップで展開し、「手牌を訂正」から再計算できます。[360pxの結果例](docs/screenshots/mobile-360/result.png)・[390pxの結果例](docs/screenshots/mobile-390/result.png)

### 符計算早見表

「符計算早見表」を開くと、面子・雀頭・待ち・固定符を一覧できます。「計算に戻る」で入力を引き継ぎます。公開後は `/mahjong-score-calculator/#fu-reference` に直接アクセスできます。[360pxの早見表](docs/screenshots/mobile-360/fu-reference.png)・[390pxの早見表](docs/screenshots/mobile-390/fu-reference.png)

### 得点早見表

計算画面から「符計算早見表」「得点早見表」を開けます。得点早見表は子の30符ロンから始まり、親子・ロン／ツモ・符数を切り替えられます。

### 対応ルールと制約

四人打ちリーチ麻雀を対象とし、喰いタンあり、赤五各1枚、連風牌の雀頭4符、切り上げ満貫なしの設定で計算します。
数え役満・ダブル役満・役満の複合に対応します。
責任払いが成立する候補では、供給者を特定できないため支払い内訳を保留します。
詳細は[点数判定の説明](docs/scoring.md)を参照してください。

## 開発

React / TypeScript / Viteで構築しています。Node.js 24系とnpm、またはDockerとDocker Composeを使用します。

### ローカル起動

Node.js 24系とnpmを使用します。リポジトリのルートで実行してください。

```sh
npm ci
npm run dev
```

ブラウザで http://localhost:5173/mahjong-score-calculator/ を開きます。ポートが使用中の場合はViteが表示したURLを使用してください。

### Dockerで起動

Docker Composeが使える環境で、リポジトリのルートから起動します。

```sh
docker compose up --build
```

[ローカルのアプリ](http://localhost:5173/mahjong-score-calculator/) を開きます。ソースを保存するとViteが画面を更新します。依存パッケージやパッチを変更した場合は同じコマンドで再ビルドしてください。

別ターミナルでの単体テストは `docker compose exec web npm test`、本番ビルドは `docker compose exec web npm run build`、停止は `docker compose down` です。

### テスト・型検査・ビルド

```sh
npm test
npm run typecheck
npm run build
npm run preview
```

単体テストはVitestで実行します。ビルドは型検査後に `dist/` を生成します。
本番ビルドの確認先は http://localhost:4173/mahjong-score-calculator/ です。
Lint・書式チェック用のnpmスクリプトは現在定義していません。

### モバイルE2Eとスクリーンショット

Playwrightが本番ビルドを起動し、Chromiumで初期画面の見出し・タイトル・横スクロールの有無を検証します。実画面のPNGは [360×800](docs/screenshots/mobile-360/home.png) と [390×844](docs/screenshots/mobile-390/home.png) で確認できます。

```sh
npx playwright install --with-deps chromium --only-shell
npm run e2e
npm run e2e:report
```

E2Eを実行すると画像が更新されます。画面を変更したときは対応するPNGの差分を確認してください。テストは `e2e/` 配下に置きます。PRのActionsでは `mobile-e2e` をダウンロードし、展開した `playwright-report/index.html` から各端末幅の画像と、失敗時のトレースを確認できます。

### ディレクトリ構成

| パス | 責務 |
| --- | --- |
| `src/` | Reactの画面・入力部品、点数計算、符計算、早見表、単体テスト |
| `e2e/` | Playwrightによるブラウザー操作の検証 |
| `docs/` | 仕様・採点ルール・画面のスクリーンショット |
| `public/` | 配信する静的ファイル・依存ライブラリーのライセンス |
| `patches/` | 採点器へ適用するパッチ |
| `.github/workflows/` | Docker・E2Eの検証とGitHub Pagesへの公開 |

### 点数計算

`@kobalab/majiang-core` の採点器をブラウザーで使用します。
採点器が選択した面子分解を取得するパッチを `npm ci` で適用し、符ガイドが示す内訳の合計と採点器の符を照合します。
役満では符を使いません。配布物には `licenses/majiang-core.txt` を同梱します。

### CI・公開

GitHubの Settings → Pages → Build and deployment で、SourceをGitHub Actionsに設定します。
`main` へのpushで「Publish GitHub Pages」が単体テストと両モバイル幅のE2Eを実行し、検証した `dist/` を配信します。
公開時に使用するパスは `/mahjong-score-calculator/` です。
配信後はデプロイ先URLに対してモバイル表示を自動検証します。公開先と結果は同ワークフローから確認できます。

[初版仕様](docs/spec.md) · [点数判定の説明](docs/scoring.md)
