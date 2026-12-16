---
title: Dataverse テーブルの 5,000 件を超えるデータを FetchXML とページング Cookie で取得する方法
description: Power Automate の Dataverse「行を一覧にする」アクションで改ページ設定が使えない FetchXML クエリ利用時に、ページング Cookie と Do until を使って 5,000 件超 (50,000 件超含む) のデータを取得する手順を解説します。
date: 2026-12-16 16:00:00
tags:
  - Power Automate
  - Cloud flow
  - Dataverse
  - Paging
  - How to
categories:
  - [Power Automate, Cloud flow]
  - [Dataverse]
---

こんにちは、Power Platform サポート チームです。  
Power Automate のクラウド フローで Dataverse テーブルからデータを取得する場合、Microsoft Dataverse コネクタの **行を一覧にする** アクションが 1 回の呼び出しで取得できる件数は既定で最大 5,000 件 (エラスティック テーブルは 500 件) です。

通常の取得であればアクションの **改ページ** 設定をオンにするだけで最大 100,000 件まで簡単に取得できますが、**FetchXML クエリを指定した場合は改ページ設定がサポートされません**。そのため、複雑な条件や関連テーブルの結合 (`link-entity`) などで FetchXML を使いつつ 5,000 件を超えるデータを取得したい場合は、フロー側でページング処理を構成する必要があります。

本記事では、50,000 件を超えるデータにも対応し、[FetchXML を使用したページングの結果 (FetchXml ページング モデル)](https://learn.microsoft.com/ja-jp/power-apps/developer/data-platform/fetchxml/page-results#fetchxml-paging-models) でも推奨されている **ページング Cookie (`paging-cookie`)** を使って、5,000 件を超える Dataverse データをクラウド フローで取得する方法を、新しいデザイナーの画面とともに解説します。

本記事でわかることは次のとおりです。

- 「改ページ」設定と FetchXML ページングの使い分け
- FetchXML クエリの用意方法 (直接記述する方法と、最新の高度な検索から出力する方法)
- ページング Cookie (`@Microsoft.Dynamics.CRM.fetchxmlpagingcookie`) と `Do until` を使ったクラウド フローの作成手順
- 実装時の注意点 (`order` の指定、`Do until` の制限、ページング Cookie が返されないクエリなど)

## 改ページ設定と FetchXML ページングの使い分け

まずは、本当に FetchXML によるページングが必要かを確認します。

### 通常の取得 (最大 100,000 件まで): 「改ページ」設定を使う

FetchXML クエリを使わず、**行を一覧にする** アクションの「列を選択する」「行のフィルター」「並べ替え順」などで条件を指定できる場合は、アクションの **改ページ** 設定を使うのが最も簡単です。

1. 新しいデザイナーで **行を一覧にする** アクションを選択し、**設定** タブを開きます。
1. **ネットワーキング** セクションの **改ページ** をオンにし、**しきい値** に取得したい件数 (最大 `100000`) を入力します。

   ![](./dataverse-fetchxml-paging/pagination-setting.png)

この設定だけで、Power Automate が内部的にページングを行い、最大 100,000 件までのデータをまとめて取得します。

### FetchXML ページングが必要なケース

次のいずれかに該当する場合は、フロー側で FetchXML によるページング処理を実装します。

- 複数の関連テーブルを結合する複雑な条件など、**FetchXML クエリ** を使う必要があり、取得対象が 5,000 件を超える場合 (**FetchXML クエリを指定すると改ページ設定は機能しません**)
- **改ページ** 設定のしきい値上限 (100,000 件) を超える件数を順次処理したい場合

### FetchXML の 2 つのページング モデル

Dataverse の FetchXML には、次の 2 種類のページング モデルがあります。

| ページング モデル | 指定する属性 | 特徴と制限 |
| --- | --- | --- |
| シンプルなページング | `count`、`page` | 実装は簡単ですが、**合計 50,000 件が上限** であり、ページが進むほどパフォーマンスが低下します。 |
| **ページング Cookie (推奨)** | `count`、`page`、`paging-cookie` | 直前の応答に含まれるページング Cookie を次の要求に渡します。**50,000 件を超えるデータセットにも対応** でき、すべてのサイズのデータセットで推奨されています。 |

詳細は公開ドキュメントの [FetchXML を使用したページングの結果 (FetchXml ページング モデル)](https://learn.microsoft.com/ja-jp/power-apps/developer/data-platform/fetchxml/page-results#fetchxml-paging-models) をご確認ください。本記事では、推奨されている **ページング Cookie** を使った構成をご紹介します。

## FetchXML クエリの用意方法

基本的な FetchXML クエリは数行の XML で記述できるため、簡単な条件であればツールを使わずにそのまま書くことができます。

```xml
<fetch page="1" count="5000">
  <entity name="account">
    <attribute name="name" />
    <attribute name="address1_city" />
    <order attribute="name" descending="false" />
    <order attribute="accountid" descending="false" />
  </entity>
</fetch>
```

> [!TIP]
> 複雑なフィルター条件や関連テーブルの条件を画面から作成したい場合は、モデル駆動型アプリの **最新の高度な検索** (**フィルターを編集する** パネル上部の **FetchXML のダウンロード**) から FetchXML ファイルを出力して流用できます。操作手順は、[従来の高度な検索の非推奨と最新の高度な検索 (フィルター編集・個人用ビュー) の使い方](https://jpdynamicscrm.github.io/blog/dataverse/model-driven-app-modern-advanced-find/) をご覧ください。

## ページング Cookie を使用したクラウド フローの作成手順

ここからは、Dataverse の `取引先企業` (`account`) テーブルを対象に、ページング Cookie を使ってすべての行を順番に取得するサンプル フローの作成手順を説明します。

完成形の全体像は次のとおりです。変数を 2 つ初期化し、`Do until` ループの中で **行を一覧にする**、**ページング Cookie の更新**、**ページ番号の増分** を繰り返します。

![](./dataverse-fetchxml-paging/flow-overview.png)

> [!NOTE]
> 本記事に記載するサンプル式および FetchXML は、動作の理解を目的とした参考例です。本番環境へ適用される際は、お客様の要件やデータ量に合わせて十分に検証のうえご利用ください。

### 1. ページ番号を格納する変数を初期化する

最初に、取得対象のページ番号を管理する整数型の変数を作成します。1 ページ目から開始するため、初期値は `1` にします。

1. トリガー (本例では **フローを手動でトリガーする**) の下に **変数を初期化する** アクションを追加します (分かりやすくするため、アクション名を `ページ番号の初期化` に変更しています)。
1. 次のように設定します。
   - **名前**: `varPage`
   - **種類**: `整数`
   - **値**: `1`

   ![](./dataverse-fetchxml-paging/step1-init-page.png)

### 2. ページング Cookie を格納する変数を初期化する

次に、Dataverse から返されるページング Cookie を保持するための文字列型の変数を作成します。1 ページ目の取得時は Cookie が不要なため、初期値は空にします。

1. **変数を初期化する** アクションを追加します (本例ではアクション名を `ページング Cookie の初期化` に変更しています)。
1. 次のように設定します。
   - **名前**: `varPagingCookie`
   - **種類**: `文字列`
   - **値**: (空欄のまま)

   ![](./dataverse-fetchxml-paging/step2-init-cookie.png)

### 3. Do until アクションで繰り返し条件を設定する

次のページを示すページング Cookie が返されなくなる (`varPagingCookie` が空になる) まで処理を繰り返すため、**Do until** アクションを追加します。Power Automate の `Do until` はループ内の処理を実行したあとに停止条件を評価するため、初期値が空でも 1 ページ目は必ず実行されます。

1. **制御** コネクタの **Do until** アクションを追加します。
1. **ループ停止条件** を次のように設定します。
   - 左辺: 動的コンテンツから `varPagingCookie` を選択
   - 演算子: `等しい`
   - 右辺: (空欄のまま)
1. 必要に応じて、**詳細パラメーター** から **件数** と **タイムアウト** を調整します。既定では **件数** が `60` 回、**タイムアウト** が `PT1H` (1 時間) に制限されているため、1 ページ 5,000 件で 300,000 件を超えるデータを取得する場合は、データ量に応じて **件数** (最大 `5000`) と **タイムアウト** (最大 `P30D`) を引き上げてください。

   ![](./dataverse-fetchxml-paging/step3-do-until.png)

### 4. FetchXML クエリを指定して「行を一覧にする」を実行する

`Do until` の中に Microsoft Dataverse コネクタの **行を一覧にする** アクションを追加し、変数 `varPage` と `varPagingCookie` を組み込んだ FetchXML クエリを指定します。

1. `Do until` の中で **行を一覧にする** アクションを追加します。
1. **テーブル名** に対象テーブル (例: `取引先企業`) を選択します。
1. **詳細パラメーター** で **FetchXML クエリ** を表示し、次の FetchXML を設定します。

```xml
<fetch page="@{variables('varPage')}" count="5000" @{if(empty(variables('varPagingCookie')), '', concat('paging-cookie="', variables('varPagingCookie'), '"'))}>
  <entity name="account">
    <attribute name="name" />
    <attribute name="address1_city" />
    <order attribute="name" descending="false" />
    <order attribute="accountid" descending="false" />
  </entity>
</fetch>
```

※新しいデザイナーで設定する際は、`page="..."` の値に動的コンテンツ `varPage` を挿入し、その後ろの式部分に数式タブから次の式を挿入します。

```text
if(empty(variables('varPagingCookie')), '', concat('paging-cookie="', variables('varPagingCookie'), '"'))
```

※下図のスクリーンショットでは、10 件のサンプル データで複数ページの動作を確認するため `count="3"` としています。本番環境では標準テーブルの最大ページ サイズである `count="5000"` (または要件に応じた件数) を指定してください。

![](./dataverse-fetchxml-paging/step4-list-rows.png)

取得した各ページの行に対して後続処理 (メール送信、別システムへの連携、配列変数への追加など) を行いたい場合は、この **行を一覧にする** アクションの直後に配置します。

### 5. 応答からページング Cookie を抽出して変数を更新する

次のページが存在する場合、**行を一覧にする** の応答本文には `@Microsoft.Dynamics.CRM.fetchxmlpagingcookie` というプロパティが含まれます。この値は XML 要素の `pagingcookie` 属性の中に **2 回 URL エンコードされた文字列** として格納されているため、次の変換を行ってから `varPagingCookie` に格納します。

1. XML の `/cookie/@pagingcookie` 属性を取り出す (`xpath(xml(...), 'string(/cookie/@pagingcookie)')`)
1. `decodeUriComponent()` を 2 回適用して URL デコードする
1. FetchXML の属性値として安全に埋め込めるよう、`&`・`<`・`>`・`"` を XML エスケープする

次の手順で **変数の設定** アクションを構成します。

1. **行を一覧にする** の下に **変数の設定** アクションを追加します (本例ではアクション名を `ページング Cookie の更新` に変更しています)。
1. **名前** に `varPagingCookie` を選択し、**値** の数式タブに次の式を入力します。

```text
if(empty(outputs('行を一覧にする')?['body/@Microsoft.Dynamics.CRM.fetchxmlpagingcookie']), '', replace(replace(replace(replace(decodeUriComponent(decodeUriComponent(xpath(xml(outputs('行を一覧にする')?['body/@Microsoft.Dynamics.CRM.fetchxmlpagingcookie']), 'string(/cookie/@pagingcookie)'))), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;'))
```

※アクション名を変更している場合は、式中の `outputs('行を一覧にする')` を実際のアクション名 (スペースは `_` に置換) に合わせて書き換えてください。

![](./dataverse-fetchxml-paging/step5-set-cookie.png)

最終ページに到達すると応答に `@Microsoft.Dynamics.CRM.fetchxmlpagingcookie` が含まれなくなるため、上記の式は空文字 `''` を返し、ループが終了します。

### 6. ページ番号をインクリメントする

最後に、次のループで要求するページ番号を 1 つ進めます。

1. **ページング Cookie の更新** の下に **変数の増分** アクションを追加します (本例ではアクション名を `ページ番号の増分` に変更しています)。
1. 次のように設定します。
   - **名前**: `varPage`
   - **値**: `1`

   ![](./dataverse-fetchxml-paging/step6-increment-page.png)

## 動作確認

サンプル データとして 10 件の取引先企業が登録された環境で、`count="3"` としてフローを実行した結果です。

1 ページ目 (3 件)、2 ページ目 (3 件)、3 ページ目 (3 件)、4 ページ目 (1 件) の合計 4 回の反復 (`1 / 4` ～ `4 / 4`) ですべてのレコードが取得され、最終ページでページング Cookie が空になった時点でループが正常終了しました。2 ページ目以降の **行を一覧にする** の入力では、前ページから引き継いだ `paging-cookie` 属性が自動で付与されていることも確認できます。

![](./dataverse-fetchxml-paging/test-run-succeeded.png)

## 注意事項

- **`top` 属性とページングは併用できません**: FetchXML の `<fetch>` 要素に `top` 属性が含まれているとページングと競合するため、必ず `top` を除き、`count`・`page`・`paging-cookie` を使用してください。
- **一意な並べ替え順 (`<order>`) を指定してください**: 一貫したページング結果 (行の重複や抜け漏れ防止) を得るため、`<order>` 要素を指定し、同じ値が複数行に存在し得る列で並べる場合は主キー列 (例: `accountid`) も末尾の並べ替え条件に含めてください。
- **ページング Cookie が返されないクエリがあります**: `link-entity` (関連テーブル) の列で並べ替えた場合など、一部のクエリでは Dataverse がページング Cookie を返しません。ページング Cookie が返されないクエリの場合は、本サンプルの終了条件 (`@Microsoft.Dynamics.CRM.fetchxmlpagingcookie` が空) では 1 ページ目でループが終了してしまいます。その場合はクエリの並べ替え条件を見直すか、シンプルなページング (最大 50,000 件の制限あり) の採用をご検討ください。
- **Power Automate の制限に留意してください**: クラウド フローにはコンテンツ スループット制限、メッセージ サイズ制限、および `Do until` の回数・時間制限があります。FetchXML の `<attribute>` で必要な列だけを明示的に指定し、1 回あたりの応答サイズを抑えることを推奨します。

## まとめ

- Dataverse テーブルから 5,000 件〜100,000 件のデータを取得するだけなら、まず **行を一覧にする** アクションの **設定** > **改ページ** を使うのが最もシンプルです。
- **FetchXML クエリ** を使う場合は **改ページ** 設定がサポートされないため、`Do until` と **ページング Cookie (`paging-cookie`)** を組み合わせて順次取得します。
- 応答の `@Microsoft.Dynamics.CRM.fetchxmlpagingcookie` から取り出した値を 2 回 URL デコードして XML エスケープすることで、50,000 件を超えるデータセットでもパフォーマンスを保ちながら全件取得できます。

## 参考情報

- [フローで行のリストを使用する - Power Automate](https://learn.microsoft.com/ja-jp/power-automate/dataverse/list-rows)
- [FetchXML を使用したページングの結果 - Microsoft Dataverse](https://learn.microsoft.com/ja-jp/power-apps/developer/data-platform/fetchxml/page-results)
- [FetchXML を使用した行の並べ替え - 順序付けとページング](https://learn.microsoft.com/ja-jp/power-apps/developer/data-platform/fetchxml/order-rows#ordering-and-paging)
- [Power Automate の制限と構成](https://learn.microsoft.com/ja-jp/power-automate/limits-and-config)
- [従来の高度な検索の非推奨と最新の高度な検索 (フィルター編集・個人用ビュー) の使い方](https://jpdynamicscrm.github.io/blog/dataverse/model-driven-app-modern-advanced-find/)
- [Power Automate のクラウド フローでコネクタの nextLink を使用して続きのデータを取得する方法](https://jpdynamicscrm.github.io/blog/powerautomate/cloud-flow-connector-paging/)
