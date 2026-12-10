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
