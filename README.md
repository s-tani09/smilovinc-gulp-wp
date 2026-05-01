# Gulp WordPress / 静的HTML テンプレート

Smilovinc Web事業部 — WordPress・静的HTMLのコーディングテンプレート。

## 使用環境

- Node.js 18以上
- npm 8以上

```bash
node -v  # 確認
npm -v   # 確認
```

## セットアップ

```bash
npm install       # パッケージをインストール（初回のみ）
npx gulp          # 開発モード起動（ウォッチ + ブラウザ同期）
npx gulp build    # 本番ビルド → dist/
```

## ディレクトリ構成

```
src/
├── html/
│   ├── _partials/              ← @@include で読み込むパーツ（_ がないと出力される）
│   │   ├── head.html
│   │   ├── header.html
│   │   └── footer.html
│   └── index.html              ← 各ページ（_なしファイルが dist/ に出力）
└── assets/
    ├── images/
    ├── js/
    │   └── main.js
    └── sass/
        ├── style.scss          ← エントリーポイント（触らない）
        ├── global/
        │   ├── _functions.scss
        │   ├── _variables.scss ← ブレークポイント方針もここで切り替え
        │   ├── _breakpoints.scss
        │   └── _index.scss
        ├── foundation/
        ├── layout/
        └── object/
            ├── component/
            ├── project/
            └── utility/

dist/                           ← 自動生成。編集禁止。
```

## HTMLインクルード

`@@include()` でパーツを読み込む。変数渡しも可能。

```html
@@include("./_partials/head.html", {
  "title": "ページタイトル | サイト名",
  "description": "ページの説明（70〜120文字）",
  "canonical": "https://example.com/about/"
})
```

## コーディングルール

Viteテンプレートと共通（FLOCSS + BEM + rem() + mq()）。

### ブレークポイント方針の切り替え

`src/assets/sass/global/_variables.scss` だけ変更：

```scss
$breakpoint-type: "sp";  // モバイルファースト（デフォルト）
$breakpoint-type: "pc";  // PCファースト
```

### 余白ルール

| 用途 | プロパティ |
|------|---------|
| 縦方向の要素間隔 | `margin-top` |
| 横方向の要素間隔 | `margin-left` |
| 要素の内側余白 | `padding` |

## 納品

```bash
npx gulp build          # dist/ に最終ビルドを生成
rm -rf node_modules/    # 納品前に削除
```

`dist/` フォルダをサーバーにアップロード。
`node_modules/` は納品物に含めない。
