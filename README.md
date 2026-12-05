# Lit NewTab

Chrome の「新しいタブ」ページ風のスタートページです（Lit + Vite）。

## 機能

- Google 検索ボックス（URL を入力するとそのまま開く・検索履歴のサジェスト・音声検索）
- ショートカット（追加 / 編集 / 削除 / ドラッグで並べ替え、最大 10 個）
- カスタマイズパネル（ライト / ダーク / システム、グラデーション背景、画像アップロード・URL 指定、ショートカットの表示切替）
- 設定はすべて `localStorage` に保存

## 使い方

```bash
npm install
npm run dev      # 開発サーバー
npm run build    # dist/ に出力
```

ブラウザの「起動時に開くページ」やホームページに、`npm run dev` / `npm run preview` の URL や `dist/` をデプロイした URL を設定すれば、新しいタブページの代わりとして使えます。
