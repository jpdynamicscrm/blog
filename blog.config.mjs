/**
 * チームごとのブログ設定（この 1 ファイルだけでタイトル・URL・色・カテゴリ順を切り替え可能）
 */
export const siteConfig = {
  /** 公開サイトのオリジン URL（末尾スラッシュなし） */
  siteUrl: 'https://jpdynamicscrm.github.io',
  /** サブパス（例: '/blog'。ルート公開なら '/'） */
  basePath: '/blog',

  /** トップページの見出し・<title>・RSS に使われる正式タイトル */
  title: 'Japan Power Platform Support Blog',
  /** ヘッダー左上用の短縮タイトル（省略時は title を使用・長すぎる場合は自動で省略記号） */
  headerTitle: 'Power Platform サポートブログ',
  /** トップページの説明文・meta description */
  subtitle:
    '日本マイクロソフトのテクニカル サポート チームによる技術ブログです。Power Apps・Power Automate・Dataverse・Copilot Studio・Power Pages・Dynamics 365 の運用ノウハウやトラブルシューティングを発信しています。',
  /** フッターのコピーライト表示名 */
  teamName: 'Japan Power Platform Support Team',
  /** 記事末尾の免責事項 */
  disclaimer:
    '※本記事は公開・更新時点の情報です。記載内容やリンク先の情報は、予告なく変更される場合があります。',

  /** 記事ソースの GitHub リポジトリ情報 */
  githubUrl: 'https://github.com/jpdynamicscrm/blog',
  githubBranch: 'master',

  /** 親ポータル（他製品のサポート情報など）への外部リンク（不要なら url を空文字に） */
  portal: {
    headerLabel: '他製品のサポート情報',
    footerLabel: 'CSS Japan サポート情報',
    url: 'https://cssjpn.github.io/',
  },

  /** 検索モーダルの入力ヒント */
  searchPlaceholder: 'キーワードで検索（例: Dataverse 容量、クラウドフロー、開発者環境）',

  /** 1 ページあたりの表示記事数 */
  postsPerPage: 12,

  /** チームごとのキーカラー設定（ライト／ダーク） */
  theme: {
    light: {
      brand: '#0067b8',
      brandHover: '#005091',
    },
    dark: {
      brand: '#58a6ff',
      brandHover: '#79b8ff',
    },
  },

  /**
   * カテゴリ一覧の優先並び順（および PR チェックの許可リスト）
   * ※ナビゲーション UI は最大 2 階層（[大カテゴリ] または [大カテゴリ, サブカテゴリ]）まで対応
   */
  categoryOrder: [
    ['サポートサービスのご利用について'],
    ['Power Apps'],
    ['Power Apps', 'Canvas app'],
    ['Power Apps', 'Model-driven app'],
    ['Power Automate'],
    ['Power Automate', 'Cloud flow'],
    ['Power Automate', 'Desktop flow'],
    ['Dynamics 365'],
    ['Power Pages'],
    ['Power Platform Admin Center'],
    ['Dataverse'],
    ['Microsoft Copilot Studio'],
    ['AI Builder'],
    ['Dataflow'],
  ],
};
