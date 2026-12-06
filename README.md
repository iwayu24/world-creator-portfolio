# World Creator Quest — 冒険者ポートフォリオサイト

ドット絵の男性勇者キャラクター（村人と同じ1タイル等身大サイズ）で村を回遊し、作品・高解像度写真館・旅の日誌・ドラクエ風コマンドバトルミニゲームを体験できるポートフォリオサイトです。

## 主な特徴

- **村の回遊マップ (`/`)**: WASD / 矢印キー / クリック移動に加え、スマホでは**右下のバーチャルジョイコン**で片手操作が可能（PCでも右上の `PAD` ボタンで表示テストできます）。画面下の常設コマンドメニューから各ページへ1タップ移動もできます。
- **写真館 (`/photo`)**: `public/photos/hd/` に置いた高解像度写真を `npm run photos:build` で自動ドット絵化。クリックすると荒いドットから徐々にピントが合うデピクセル演出を経て本物の高解像度写真（EXIF表示＆`PIXEL / HD` 切替付き）が開きます。
- **旅の日誌 (`/diary`)**: **Git + Markdown (MDX)** 管理。`content/diary/` に `.mdx` ファイルを追加して `git push` するだけで記事が公開されます。記事内では `![説明](pixelphoto:写真ID)` と書くことで、クリックでドット絵から高解像度に切り替わる写真を埋め込めます。
- **闘技場ミニゲーム (`/game`)**: 村と同じ勇者キャラを使ったドラクエ風ターン制コマンドバトル。勝利するとレベル・EXP・ハイスコアが保存され、村のHUDやギルド画面にも反映されます。
- **ギルド (`/profile`) / 工房 (`/works`) / 伝書鳩ポスト (`/contact`)**: World Creator のステータス、制作実績、お問い合わせフォーム。

## ローカル起動方法

```bash
npm install
npm run photos:build
npm run dev
```

ブラウザで `http://localhost:3000` を開いて確認できます。

## 日記（ブログ）の追加方法

1. `content/diary/YYYY-MM-DD-slug.mdx` を新規作成します。
2. 先頭にフロントマターを記述します（`category` は `diary` / `photo` / `dev` から選択）。

```markdown
---
title: "新しい旅の記録"
date: "2026-12-10"
category: "photo"
tags: ["Photo", "Travel"]
coverPhotoId: "sunset-coast"
summary: "記事の要約文をここに書きます。"
---

本文をここに書きます。写真を記事内に埋め込む場合は以下のように記述します。

![夕暮れの海辺](pixelphoto:sunset-coast)
```

## 自分の写真を追加・差し替える方法

※初期状態ではサンプル用の風景画像（6枚）が `public/photos/hd/` に入っています。

1. ご自身が撮影した `.jpg` または `.png` 写真を `public/photos/hd/` に配置します（例: `my-trip.jpg`）。
2. `npm run photos:build` を実行すると、`public/photos/pixel/my-trip.png` が自動生成されます。
3. `content/photos.json` にタイトル・撮影場所・カメラ設定・ストーリーを追記します。

## Vercel への公開

GitHub リポジトリへ Push し、Vercel でインポートするだけでそのままデプロイできます（Build Command: `npm run build`）。
