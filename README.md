# Japan Dynamics CRM & Power Platform Support Blog

日本マイクロソフト Dynamics CRM & Power Platform サポート チームのブログです。

公開先: [https://jpdynamicscrm.github.io/blog/](https://jpdynamicscrm.github.io/blog/)

## 記事を追加・更新する

1. `articles/` の下の該当するフォルダー (`powerapps`、`powerautomate`、`dataverse`、`copilotstudio` など) に Markdown ファイルを置きます。
   - 新規作成・リネームするファイルの名前は kebab-case にします (例: `how-to-use-xyz.md`)。
   - 画像は記事と同じ名前のフォルダーに置き、`![](./how-to-use-xyz/01-image.png)` のように参照します。
2. ファイルの先頭 (front matter) は次の形で書きます。インデントにはタブではなく半角スペース (2 文字) を使ってください。

   ```markdown
   ---
   title: 記事のタイトル
   date: 2026-11-12 10:00
   tags:
     - Power Apps
   categories:
     - [Power Apps, Canvas app]
   ---

   こんにちは、Power Platform サポート チームです。

   本記事では、〇〇についてご案内します。

   <!-- more -->

   (本文)
   ```

   - 注意書きなどのコールアウトには GitHub Alerts 記法 (`> [!NOTE]`、`> [!TIP]`、`> [!IMPORTANT]`、`> [!WARNING]`、`> [!CAUTION]`) が使えます。

3. Pull Request を作成すると、次の項目が CI で自動チェックされます。

   | 項目 | ルール |
   | --- | --- |
   | ファイル名 | 新規・リネーム時は kebab-case |
   | YAML インデント | front matter 内にタブ文字を含めない (半角スペースを使用) |
   | `title` | 必須 |
   | `date` | `YYYY-MM-DD`、`YYYY-MM-DD HH:mm`、`YYYY-MM-DD HH:mm:ss` のいずれか |
   | `tags` | 1 つ以上 |
   | `categories` | 1 つ以上。`- [Power Apps, Canvas app]` の形式で、[`blog.config.mjs`](blog.config.mjs) の `categoryOrder` にあるもの |
   | `<!-- more -->` | 本文に必須 (記事一覧ページの抜粋生成に使用) |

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
