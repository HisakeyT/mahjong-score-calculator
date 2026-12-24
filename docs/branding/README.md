# ファビコンと共有画像

ホーム画面（`src/Home.tsx`、`src/home.css`、`src/styles.css`）の文言・配色と、
`src/MahjongTile.tsx` の牌の図形を使った静的画像です。

- `public/favicon.svg`：五筒をモチーフにしたファビコンの原本。
- `public/favicon.ico`：16・32・48pxの互換用ファビコン。
- `public/apple-touch-icon.png`：180×180pxのホーム画面アイコン。
- `docs/branding/ogp.svg`：OGP画像の編集用原本。
- `public/ogp.png`：1200×630pxのSNS共有画像。

ホーム画面の配色、見出し、牌のデザインを変えた際は原本と配信用画像も確認してください。
再書き出しには日本語フォント（Noto Sans CJK JP）、Inkscape、ImageMagick 7を使えます。
アプリのビルドにこれらのツールは不要です。

リポジトリルートで実行する例：

```sh
inkscape docs/branding/ogp.svg --export-filename=public/ogp.png

tmp_dir=$(mktemp -d)
trap 'rm -rf "$tmp_dir"' EXIT
for size in 16 32 48 180; do
  inkscape public/favicon.svg --export-width="$size" --export-height="$size" \
    --export-filename="$tmp_dir/favicon-$size.png"
done
magick "$tmp_dir/favicon-16.png" "$tmp_dir/favicon-32.png" "$tmp_dir/favicon-48.png" public/favicon.ico
magick "$tmp_dir/favicon-180.png" -background '#18593e' -alpha remove -alpha off PNG24:public/apple-touch-icon.png
```

クローラーがJavaScriptを実行しなくても参照できるように、OGP・Xカードのメタタグは
`index.html` に記述しています。公開URLを変更するときは同ファイルの絶対URLも更新してください。
