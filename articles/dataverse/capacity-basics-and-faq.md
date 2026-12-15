---
title: Dataverse のストレージ容量について
description: Dataverse ストレージ容量（データベース・ファイル・ログ）の仕組み、ライセンスによる既定・追加容量の付与、超過時の影響、容量削減やよくある質問を体系的に解説します。
date: 2026-12-04 10:00
tags:
  - Power Platform
  - Dataverse
  - Dataverse ストレージ
categories:
  - [Dataverse]
---

こんにちは、Power Platform サポート チームの鎌田です。

今回は、Dataverse のストレージ容量の仕組み、ライセンスによる付与の考え方、超過時の影響や削減方法についてご説明いたします。

<!-- more -->
## 目次

1. [Dataverse ストレージの概要](#anchor-about-storage)
2. [ライセンスによる容量付与の考え方](#anchor-license-entitlement)
3. [よくあるご質問](#anchor-QA)
4. [関連する容量管理ガイド](#anchor-related-guides)
5. [おわりに](#anchor-finish)
6. [参考情報](#anchor-reference)

<a id='anchor-about-storage'></a>
## 1. Dataverse ストレージの概要

### 保存されるデータと容量の種類について
Power Platform では、各 Dataverse 環境に格納された Dataverse のデータを「Dataverse ストレージ容量」としてテナントごとに計上します。
Dataverse のデータはその特性に応じて以下の 3 種類の領域に格納されます。

- **データベース容量**: 通常の業務データなど、リレーショナル データベースでの保存に適したデータが格納されます。
- **ファイル容量**: 添付ファイルや画像など、BLOB 形式での保存に適したデータが格納されます。
- **ログ容量**: 監査ログやプラグイン トレース ログなど、長期保存される履歴データが格納されます。

### テナントごとの容量割り当てについて
Power Platform のクラウド リソースを適切に利用するため、契約しているライセンスに応じてテナントごとに容量上限が割り当てられます。
容量上限を超過した場合でも、直ちに実稼働環境での通常業務 (データ登録など) が停止されるわけではありませんが、環境の新規作成やコピーなど一部の環境管理操作が制限されます。
具体的な挙動や容量削減の方法は、後述の [よくあるご質問](#anchor-QA) をご覧ください。

詳細は [Dataverse 容量に基づくストレージの詳細](https://learn.microsoft.com/ja-jp/power-platform/admin/capacity-storage) をご覧ください。

<a id='anchor-license-entitlement'></a>
## 2. ライセンスによる容量付与の考え方

従量課金制 (Pay-as-you-go) を利用していない場合、テナントに付与される Dataverse ストレージ容量は、次の合算で決まります。

**テナントの「既定の容量」 + ライセンス購入数に応じた「追加容量」 + 容量アドオン (1 GB 単位) = テナントに付与される容量**

### 既定の容量
Power Apps、Power Automate、Copilot Studio、Power Pages、Dynamics 365 などの対象ライセンスを契約すると、テナントごとに 1 回分の「既定の容量」が付与されます。
**複数種類の対象ライセンスを契約しても既定の容量は合算されず、1 テナントにつき 1 回分のみ適用されます。**

### ライセンスごとの追加容量とアドオン
- **ユーザー ライセンスなどによる追加容量**: 対象のライセンスを購入した数に応じて、データベース・ファイルなどの容量がテナントに自動で加算されます (ライセンスの種類によっては追加容量が付与されないものもあります)。
- **キャパシティ アドオン**: 容量が不足する場合は、「データベース」「ファイル」「ログ」それぞれ 1 GB 単位でアドオンを追加購入できます。

※ 従量課金制プランをリンクした環境では、環境ごとに個別の容量枠が用意され、テナントのプリペイド容量とは別に管理されます。詳細は [Dataverse 容量メーター](https://learn.microsoft.com/ja-jp/power-platform/admin/pay-as-you-go-meters?tabs=image#dataverse-capacity-meter) をご覧ください。

### 付与容量の確認方法
ライセンスごとの具体的な付与サイズはライセンス ガイドの改定で変更されることがあります。最新の内訳は、以下からご確認ください。

- **実際のテナント付与容量**: Power Platform 管理センターで [ライセンス] > [キャパシティ アドオン] > [概要] タブの [ソースごとのストレージ容量]、または [ライセンス] > [Dataverse] のライセンス別内訳で確認できます。
- **ライセンス別の付与条件**: [Microsoft Power Platform のライセンスの概要](https://learn.microsoft.com/ja-jp/power-platform/admin/pricing-billing-skus) および各製品のライセンス ガイドをご覧ください。

<a id='anchor-QA'></a>
## 3. よくあるご質問
<a id='anchor-reduce-storage'></a>
### 容量が不足した場合の対処法はありますか？
1. 不要なデータや、システムにより蓄積された内部的な履歴データなどを削除して容量を確保します。
   - [ストレージの空きを増やす](https://learn.microsoft.com/ja-jp/power-platform/admin/free-storage-space)
   - [AsyncOperationBase テーブルと WorkflowLogBase テーブルからレコードをクリーンアップする](https://learn.microsoft.com/ja-jp/power-platform/admin/cleanup-asyncoperationbase-table)
   - [Dataverse 容量不足を解消！一括削除機能の使い方と注意点まとめ](https://jpdynamicscrm.github.io/blog/dataverse/capacity-reduce-with-bulk-delete/)
   - [Dataverse Search のストレージ内訳と削減の考え方 (Q&A ガイド)](https://jpdynamicscrm.github.io/blog/dataverse/capacity-search-storage-breakdown/)

2. 使用していない環境を削除して容量を確保します。検証用などで一時的に作成し、現在使用していない環境がある場合は削除をご検討ください。
   - [環境を削除する](https://learn.microsoft.com/ja-jp/power-platform/admin/delete-environment)

3. ライセンスやアドオンの購入、または従量課金制の導入により容量を追加します。データベース・ファイル・ログの各キャパシティ アドオンは 1 GB 単位で購入できます。
   - [Dynamics 365 ライセンス ガイド](https://go.microsoft.com/fwlink/?LinkId=866544&clcid=0x411) > キャパシティ ライセンス (※ PDF がダウンロードされる場合があります)
   - [Power Apps および Power Automate ライセンス ガイド](https://go.microsoft.com/fwlink/?LinkId=2085130&clcid=0x411) > キャパシティ アドオン (※ PDF がダウンロードされる場合があります)

   テナントに割り当てられている容量の詳細は、Power Platform 管理センターの [ライセンス] > [キャパシティ アドオン] > [概要] タブ > [ソースごとのストレージ容量] から確認できます。

### 容量を超過するとどうなりますか？
テナントの容量上限を超過した場合、以下の環境管理操作が制限されます。

- 新しい環境の作成 (1 GB 以上の空き容量が必要)
- 環境のコピー (1 GB 以上の空き容量が必要)
- 環境の復元 (1 GB 以上の空き容量が必要)
- 試用環境を有料環境に変換 (1 GB 以上の空き容量が必要)
- 環境の回復 (1 GB 以上の空き容量が必要)
- Dataverse データベースを環境に追加

なお、今後の Dataverse ストレージ検証のロールアウト後は、容量超過状態が長期にわたって解消されない場合、従量課金制が有効でないサンドボックス環境に対して段階的なアクセス制限 (30 日後に管理モード、90 日後に無効化) が適用される予定です (実稼働環境は対象外)。
詳細は [記憶域容量の権利を超えるための変更](https://learn.microsoft.com/ja-jp/power-platform/admin/capacity-storage#changes-for-exceeding-storage-capacity-entitlements) をご覧ください。

### 特定のストレージ領域のみ容量が超過した場合も、テナント全体の容量上限を超過しますか？
Dataverse では、各データの特性にあわせて保存コストの異なる領域にデータを格納しています。
上位のストレージ領域 (データベース、ログ、ファイルの順) に十分な空き容量がある場合は、上位ストレージの空き容量で下位ストレージの不足分が補完されます。補完を適用した後も不足が残る場合にのみ、テナント全体の容量を超過した状態とみなされます。

1. **データベース容量**: 補完されません。
2. **ログ容量**: データベース領域で補完されます。
3. **ファイル容量**: データベースおよびログ領域で補完されます。

補完の計算例は [ストレージ容量のシナリオと影響の例](https://learn.microsoft.com/ja-jp/power-platform/admin/capacity-storage#example-storage-capacity-scenarios-and-impact) および [ストレージ超過の計算方法](https://learn.microsoft.com/ja-jp/power-platform/admin/capacity-storage#how-storage-overages-are-calculated) をご覧ください。

### 環境の作成時には、どのようにストレージが消費されますか？
環境を作成するには、環境の種類や構成にかかわらず、テナントに 1 GB 以上の空き容量が必要です。空き容量が 1 GB 未満の場合は環境を作成できません。

実際の消費容量は環境の構成によって異なります。
Dataverse なしの環境では内部処理でデータベース容量が 1 GB 消費されます。Dataverse ありの環境では選択した言語やアプリなどの構成要素によって消費容量が変わり、1 GB 未満または 1 GB 超となることがありますが、作成時の目安として 1 GB の空き容量制限が設けられています。

### 環境の作成後には、どのようにストレージが消費されますか？

- **Dataverse なしの場合**: 環境作成時に消費される 1 GB のデータベース容量以外は消費されません。
- **Dataverse ありの場合**: 環境に追加した業務データなどが容量として消費されます。

また、業務データ以外の要因でも容量が増加する場合があります。

1. 週次アップデートなどの製品改善に伴う、データ構造や内部プログラム ファイルの変更
2. 検索性能向上のためのインデックス最適化 (詳細は [インデックスはデータベース ストレージの使用に影響しますか](https://learn.microsoft.com/ja-jp/power-platform/admin/capacity-storage#do-indexes-affect-database-storage-usage) をご覧ください)
3. Excel インポートなどの非同期処理で蓄積されるジョブの実行履歴データ (詳細は [AsyncOperationBase テーブルと WorkflowLogBase テーブルからレコードをクリーンアップする](https://learn.microsoft.com/ja-jp/power-platform/admin/cleanup-asyncoperationbase-table) をご覧ください)

上記 1 や 2 のように削除できない領域もありますが、3 の履歴データなどは削除できます。容量がひっ迫した場合は [容量が不足した場合の対処法はありますか？](#anchor-reduce-storage) をご覧ください。

### 既定環境や Teams 環境など、実稼働・サンドボックス以外の環境を利用しています。テナントの容量について考慮すべき点はありますか？
以下の環境は、小規模利用や検証を想定していることから、テナントの割り当て容量を消費しません (容量レポート上は 0 GB と表示されます)。

- **試用版**
- **開発者** (アンマネージド開発者環境は非推奨・2026 年 12 月 15 日から利用停止予定、マネージド環境の開発者環境は対象外。詳細は [Power Apps 開発者環境の廃止予定と必要な対応ガイド](https://jpdynamicscrm.github.io/blog/powerplatform/unmanaged-developer-environments-deprecation-guide/) をご覧ください)
- **Dataverse for Teams** (非推奨・新規作成終了。既存環境は 2027 年 9 月 15 日停止・10 月 30 日廃止予定。詳細は [Dataverse for Teams 環境の廃止予定と必要な対応ガイド](https://jpdynamicscrm.github.io/blog/dataverse/environment-teams-deprecation-guide/) をご覧ください)
- **サポート** (Microsoft サポートの調査用に作成するサポート インスタンス。詳細は [サポート インスタンスを作成する際の流れと、お客様にお願いする対応](https://jpdynamicscrm.github.io/blog/powerplatform/support-instance-provision/) をご覧ください)
- **プレビュー** (プレビュー機能検証用の特殊な環境)

また、**既定環境** には個別の付属容量 (データベース 3 GB、ファイル 3 GB、ログ 1 GB) が割り当てられており、この付属容量を超過した分のみがテナント側の容量として計上されます。
詳細は [Dataverse タブ (Microsoft Learn)](https://learn.microsoft.com/ja-jp/power-platform/admin/capacity-storage#dataverse-tab) をご覧ください。

### テナントの Dataverse 容量について通知する機能はありますか？
テナントの Dataverse 容量がひっ迫すると、以下のタイミングで通知メールおよびバナーが表示されます (上位ストレージからの補完を適用した後の実効使用率で判定されます)。

- 空き容量が全体の 15% 未満となった場合
- 空き容量が全体の 5% 未満となった場合
- 容量が上限を超過した場合

なお、通知の配信停止や送信対象・閾値を変更する機能はありません。管理者役割を持たないユーザーに通知を共有したい場合は、通知メールを転送する運用をご検討ください。
詳細は [Dataverse 容量バナーとメール通知](https://learn.microsoft.com/ja-jp/power-platform/admin/capacity-storage#dataverse-capacity-banner-and-email-notifications) をご覧ください。

### どのアプリやフローを作成した際に、容量を使用しますか？
モデル駆動型アプリや Dynamics 365 のアプリケーションを作成すると、ストレージ容量 (データベース・ファイル・ログ) を消費します。
キャンバス アプリやクラウド フローは基本的にはストレージ容量を消費しませんが、以下の場合は消費します。

- アプリやフローがソリューション内に含まれている場合
- デスクトップ フロー

<a id='anchor-related-guides'></a>
## 4. 関連する容量管理ガイド

具体的な容量削減や環境ごとの割り当て制限については、以下の記事もあわせてご覧ください。

- [Dataverse 環境の容量割り当てはソフトリミット ― 0 MB に設定しても消費は止まらない点にご注意ください](https://jpdynamicscrm.github.io/blog/dataverse/capacity-environment-allocation-soft-limit/)
- [Dataverse 容量不足を解消！一括削除機能の使い方と注意点まとめ](https://jpdynamicscrm.github.io/blog/dataverse/capacity-reduce-with-bulk-delete/)
- [Dataverse Search のストレージ内訳と削減の考え方 (Q&A ガイド)](https://jpdynamicscrm.github.io/blog/dataverse/capacity-search-storage-breakdown/)

<a id='anchor-finish'></a>
## 5. おわりに

本記事が、Dataverse ストレージ容量の管理にお役立ていただければ幸いです。
ご不明な点や容量削減でお困りのことがある場合は、弊社サポートまでお問い合わせください。

<a id='anchor-reference'></a>
## 6. 参考情報
- [Dataverse 容量に基づくストレージの詳細](https://learn.microsoft.com/ja-jp/power-platform/admin/capacity-storage)
- [テナントに Microsoft Dataverse 容量を追加](https://learn.microsoft.com/ja-jp/power-platform/admin/add-storage#purchase-dataverse-capacity-add-on)
- [セルフサービス ストレージ容量の表示](https://learn.microsoft.com/ja-jp/power-platform/admin/view-self-service-capacity)
- [Power Platform で予定されている重要な変更 (非推奨)](https://learn.microsoft.com/ja-jp/power-platform/important-changes-coming)
