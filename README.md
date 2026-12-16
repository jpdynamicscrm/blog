# Japan Power Platform Support Blog

日本マイクロソフト Power Platform サポート チームのブログです。

公開先: [https://jpdynamicscrm.github.io/blog/](https://jpdynamicscrm.github.io/blog/)

## 記事を追加・更新する

1. `articles/` の下の該当するフォルダー (`powerapps`、`powerautomate`、`dataverse`、`copilotstudio` など) に Markdown ファイルを置きます。
   - 新規作成・リネームするファイルの名前は kebab-case にします (例: `how-to-use-xyz.md`)。
   - 画像は記事と同じ名前のフォルダーに置き、`![](./how-to-use-xyz/01-image.png)` のように参照します。
2. ファイルの先頭 (front matter) は次の形で書きます。インデントにはタブではなく半角スペース (2 文字) を使ってください。

   ```markdown
   ---
   title: 記事のタイトル
   description: 記事の要約 (任意・80〜120 文字程度が目安。記事一覧や SNS 共有時の説明文に使用されます)
   date: 2026-11-12 10:00
   tags:
     - Power Apps
   categories:
     - [Power Apps, Canvas app]
   ---

   こんにちは、Power Platform サポート チームです。

   本記事では、〇〇についてご案内します。

   (本文)
   ```

   - 注意書きなどのコールアウトには GitHub Alerts 記法 (`> [!NOTE]`、`> [!TIP]`、`> [!IMPORTANT]`、`> [!WARNING]`、`> [!CAUTION]`) が使えます。
   - `description` は記事一覧では最大 2 行で表示されます。省略した場合は、本文の冒頭から自動で抜粋されます。

3. Pull Request を作成すると、次の項目が CI で自動チェックされます。

   | 項目 | ルール |
   | --- | --- |
   | ファイル名 | 新規・リネーム時は kebab-case |
   | YAML インデント | front matter 内にタブ文字を含めない (半角スペースを使用) |
   | `title` | 必須 |
   | `date` | `YYYY-MM-DD`、`YYYY-MM-DD HH:mm`、`YYYY-MM-DD HH:mm:ss` のいずれか |
   | `tags` | 1 つ以上 |
   | `categories` | 1 つ以上。最大 2 階層 (`- [大カテゴリ]` または `- [大カテゴリ, サブカテゴリ]`) で、[`blog.config.mjs`](blog.config.mjs) の `categoryOrder` にあるもの |
   | 本文見出し | 本文で `# ` (H1) を使わない (タイトルは front matter の `title` のみに記載し、本文の見出しは `##` から始める) |

Pull Request が `master` にマージされると、GitHub Actions でビルドされサイトに自動で公開されます。

## ローカルでプレビューする

Node.js (v20 以上推奨、CI では v24 を使用) が必要です。Docker は不要です。

```bash
# 初回 (または依存パッケージ更新時) のみ
npm install

# 開発サーバーを起動 (Markdown を保存すると自動でリロードされます)
npm run dev
```

起動後、[http://localhost:4321/blog/](http://localhost:4321/blog/) で確認できます。

本番と同じ静的ビルドを確認したい場合は、以下を実行します。

```bash
npm run build
npm run preview
```

## サイト設定

ブログのタイトル、説明文、キーカラー、カテゴリ一覧の表示順などは [`blog.config.mjs`](blog.config.mjs) にまとまっています。

## デザインを変更する

共通スタイルは [`src/styles/global.css`](src/styles/global.css)、記事ページの構成は [`src/pages/[...slug].astro`](src/pages/[...slug].astro) で管理しています。

- ページ背景 (`--bg-page`) とコンテンツ面 (`--bg-surface`) を分け、記事本文と記事一覧をパネルとして表示します。ライト表示とダーク表示の両方を確認してください。
- 記事一覧のパネルは、トップページ、2 ページ目以降、カテゴリ別一覧、タグ別一覧で共通です。
- 本文の余白を変更する場合は、デスクトップの目次と、スマートフォンの折りたたみ式の目次、表、コード ブロックの表示も確認してください。

変更後は `npm run build` と `npm run preview` で表示を確認し、変更前後のスクリーンショットを添えて `master` 宛ての Pull Request を作成してください。マージすると自動で公開されるため、公開前にレビューを受けてください。
