/**
 * チームごとのブログ設定（この 1 ファイルだけでタイトル・URL・色・カテゴリ順を切り替え可能）
 */
export const siteConfig = {
  /** 公開サイトのオリジン URL（末尾スラッシュなし） */
  siteUrl: 'https://jpdynamicscrm.github.io',
  /** サブパス（例: '/blog'。ルート公開なら '/'） */
  basePath: '/blog',

  /** トップページの見出し・<title>・RSS に使われる正式タイトル */
  title: 'Japan Dynamics CRM & Power Platform Support Blog',
  /** ヘッダー左上用の短縮タイトル（省略時は title を使用・長すぎる場合は自動で省略記号） */
  headerTitle: 'Power Platform サポートブログ',
  /** トップページ上部のラベル */
  eyebrow: 'Microsoft Japan Support',
  /** トップページの説明文・meta description */
  subtitle:
    '日本マイクロソフトの Dynamics CRM & Power Platform テクニカル サポート チームより、情報をお届けします！',
  /** フッターのコピーライト表示名 */
  teamName: 'Japan Dynamics CRM & Power Platform Support Team',
  /** 記事上部の免責事項 */
  disclaimer:
    '※本情報の内容（添付文書、リンク先などを含む）は、作成日時点でのものであり、予告なく変更される場合があります。',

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

  /** カテゴリ一覧の優先並び順 */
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
