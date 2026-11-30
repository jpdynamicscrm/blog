'use strict';
/*
 * テーマ (themes/jpazure) のファイルを変更せずに、サイドバーと一覧ページの表示を調整する。
 */

hexo.extend.filter.register('before_generate', () => {
  // 1. サイドバーのウィジェット構成は _config.yml の theme_config.widgets をそのまま使う
  //    (Hexo の既定マージではテーマ側の widgets 配列と結合され、削除した項目が残ってしまうため上書きする)
  if (hexo.config.theme_config && Array.isArray(hexo.config.theme_config.widgets)) {
    hexo.theme.config.widgets = hexo.config.theme_config.widgets.slice();
  }

  // 2. カテゴリ・タグの一覧ページに、どのカテゴリ・タグで絞り込んでいるかの見出しを表示する
  const headingStyle = 'margin: 50px 0 -30px 20px; text-transform: none; letter-spacing: 0.05em; font-size: 1.2em; color: #505050;';
  hexo.theme.setView('category.ejs',
    `<h2 class="widget-title" style="${headingStyle}"><%= __('category') %>: <%= page.category %></h2>\n` +
    `<%- partial('_partial/archive', {pagination: config.category, index: true}) %>\n`);
  hexo.theme.setView('tag.ejs',
    `<h2 class="widget-title" style="${headingStyle}"><%= __('tag') %>: <%= page.tag %></h2>\n` +
    `<%- partial('_partial/archive', {pagination: config.tag, index: true}) %>\n`);

  // 3. 記事一覧・記事ページの日付をリンクにしない
  //    (テーマ既定は日付を記事へのリンクにしており、日付別一覧が開くように見えるため)
  hexo.theme.setView('_partial/post/date.ejs', `<span class="<%= class_name %>">
  <time datetime="<%= date_xml(post.date) %>" itemprop="datePublished"><%= date(post.date, date_format) %></time>
</span>
`);
});
