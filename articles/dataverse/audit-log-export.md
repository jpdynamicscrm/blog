---
title: Dataverse の監査ログをエクスポートする方法
description: Dataverse の監査概要ビューから監査ログを Excel にエクスポートする手順と、エクスポートされる内容、変更前後の値が必要な場合に Web API で監査ログを取得する方法を紹介します。
date: 2026-12-21 10:00:00
tags:
  - Model-driven app
  - Dynamics
  - Dataverse
  - Governance
categories:
  - [Dataverse]
  - [Power Apps, Model-driven app]
---

こんにちは、Power Platform サポート チームの鎌田です。

Dataverse の監査ログは、監査概要ビューでレコードに対する変更履歴を確認できます。
サポート チームには、監査概要ビューの内容をエクスポートしたい、というお問い合わせをいただくことがあります。
監査概要ビューは、Excel に直接エクスポートできます。

この記事では、次の内容を紹介します。

- 監査概要ビューからの監査ログのエクスポート手順
- エクスポートされる内容と、含まれない情報
- 変更前後の値が必要な場合に、Web API で監査ログを取得する方法

## 事前準備：監査を有効にする

監査ログは、監査を有効にしたあとに発生した操作から記録されます。
過去の操作は、あとから監査ログとして取得できません。
まず、環境とテーブルの両方で監査が有効になっていることを確認します。

### 環境の監査を有効にする

1. [Power Platform 管理センター](https://admin.powerplatform.microsoft.com/) で、対象の環境を選択します。
2. 「設定」を選択します。
3. 「監査とログ」を展開し、「監査設定」を選択します。
4. 「監査の開始」をオンにして、「保存」を選択します。

    ![](./audit-log-export/admin-center-audit-settings.png)

### テーブルと列の監査を有効にする

環境の監査を有効にしても、テーブルごとの監査設定が有効になっていないと、そのテーブルのレコードに対する操作は記録されません。
取引先企業などの標準テーブルでも、既定では監査が無効な場合があります。
監査したいテーブルと列は、Power Platform 環境設定アプリの「エンティティおよびフィールドの監査設定」などから有効にし、カスタマイズを公開します。

詳細な手順は、次の公開情報をご参照ください。

- [Dataverse 監査を管理する](https://learn.microsoft.com/ja-jp/power-platform/admin/manage-dataverse-auditing)

## 監査概要ビューから監査ログをエクスポートする

### 監査概要ビューを開く

1. 環境のアプリ メニューから、「Power Platform 環境設定」アプリを開きます。
2. 左側のナビゲーションで、「システム」の「監査」を選択します。
3. 「監査概要ビュー」を選択します。

    ![](./audit-log-export/environment-settings-audit-menu.png)

> [!NOTE]
> 監査概要ビューを表示するには、概要ビューの表示権限が必要です。

### Excel にエクスポートする

1. 監査概要ビューで、必要に応じて列のフィルターを使って、エクスポートする監査ログを絞り込みます。
2. コマンド バーの「Excel にエクスポート」を選択します。

    ![](./audit-log-export/audit-summary-export.png)

3. 「監査概要ビュー 日付 時刻.xlsx」のようなファイル名で、Excel ファイルがダウンロードされます。

## エクスポートされる内容

エクスポートした Excel ファイルには、監査概要ビューに表示されている次の列が出力されます。

| 列 | 内容 |
| --- | --- |
| 更新日 | 操作が行われた日時 |
| イベント | 操作の種類 (例：更新) |
| 変更者 | 操作を行ったユーザー |
| ユーザー情報 | 操作に関連するユーザー情報 |
| レコード | 操作対象のレコード名 |
| エンティティ | 操作対象のテーブル |
| 操作 | 作成、更新、削除などの操作 |

ファイルの先頭には、「(変更しないでください) レコード ID」と「(変更しないでください) 行チェックサム」という列も出力されます。
これらはエクスポート時に付与される内部用の列ですので、編集しないようご注意ください。

> [!IMPORTANT]
> エクスポートされるのは監査概要ビューに表示されている情報のみで、変更前後の詳細レベルの値 (どの列が、どの値からどの値に変更されたか) は含まれません。
> 変更前後の値が必要な場合は、次の Web API を使用した方法をご利用ください。

## 変更前後の値が必要な場合：Web API で監査ログを取得する

Dataverse の監査ログは、`audits` テーブルに格納されており、Web API で取得できます。
取得には、監査概要ビューの表示に必要な権限 (`prvReadAuditSummary`) と、レコードの監査履歴を表示する権限 (`prvReadRecordAuditHistory`) が必要です。

以下の例では、組織の URL として `https://contoso.crm7.dynamics.com` を使用しています。
お客様の環境の URL に読み替えてください。
Web API を呼び出すための認証や、ツールの使い方については、公開情報をご参照ください。

### 監査ログの一覧を取得する

次の例は、取引先企業 (`account`) テーブルで、2026 年 12 月 1 日以降に行われた更新操作を、新しい順に 5 件取得します。
`operation` の値は、`1` が作成、`2` が更新、`3` が削除です。

```http
GET https://contoso.crm7.dynamics.com/api/data/v9.2/audits?$select=auditid,createdon,operation,objecttypecode,_objectid_value,changedata&$filter=objecttypecode eq 'account' and operation eq 2 and createdon ge 2026-12-01T00:00:00Z&$orderby=createdon desc&$top=5
```

応答の `changedata` には、変更された列の論理名と、変更前 (`oldValue`) と変更後 (`newValue`) の値が JSON 形式の文字列で格納されます。

```json
{
  "value": [
    {
      "auditid": "00000000-0000-0000-0000-000000000000",
      "createdon": "2026-12-21T10:46:22.366Z",
      "operation": 2,
      "objecttypecode": "account",
      "_objectid_value": "00000000-0000-0000-0000-000000000000",
      "changedata": "{\"changedAttributes\":[{\"logicalName\":\"telephone1\",\"oldValue\":\"03-1111-1111\",\"newValue\":\"03-2222-2222\"}]}"
    }
  ]
}
```

### 監査ログの詳細を取得する

特定の監査ログについて、変更前後の値を `OldValue` と `NewValue` として取得したい場合は、`RetrieveAuditDetails` 関数を使用します。
`Prefer: odata.include-annotations="*"` ヘッダーを付けると、操作やテーブルの表示名などの書式設定された値も取得できます。

```http
GET https://contoso.crm7.dynamics.com/api/data/v9.2/audits(00000000-0000-0000-0000-000000000000)/Microsoft.Dynamics.CRM.RetrieveAuditDetails
Prefer: odata.include-annotations="*"
```

次の応答例では、`AuditDetail` の `OldValue` と `NewValue` に、変更前後の値が含まれています。

```json
{
  "AuditDetail": {
    "@odata.type": "#Microsoft.Dynamics.CRM.AttributeAuditDetail",
    "AuditRecord": {
      "operation": 2,
      "objecttypecode": "account",
      "createdon": "2026-12-21T10:46:22.366Z"
    },
    "OldValue": {
      "@odata.type": "#Microsoft.Dynamics.CRM.account",
      "telephone1": "03-1111-1111"
    },
    "NewValue": {
      "@odata.type": "#Microsoft.Dynamics.CRM.account",
      "telephone1": "03-2222-2222"
    }
  }
}
```

> [!NOTE]
> 上記の応答例は、見やすいように一部の項目を省略しています。
> 実際の応答には、`AuditRecord` の追加の列や、書式設定された値なども含まれます。

取得した結果は、スクリプトやツールで CSV などの形式に変換して、保存や分析に利用できます。
なお、ここで紹介したリクエストは、あくまでサンプルです。

## 参考情報

- [Dataverse 監査を管理する](https://learn.microsoft.com/ja-jp/power-platform/admin/manage-dataverse-auditing)
- [監査済みデータの変更履歴を取得する](https://learn.microsoft.com/ja-jp/power-apps/developer/data-platform/retrieve-and-delete-the-history-of-audited-data-changes)