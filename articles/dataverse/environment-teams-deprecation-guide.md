---
title: Dataverse for Teams 環境の廃止予定と必要な対応ガイド
date: 2026-12-04 10:00
tags:
  - Power Platform
  - Dataverse
  - Dataverse for Teams
  - Environment
  - 非推奨
categories:
  - [Dataverse]
---

こんにちは、Power Platform サポート チームの鎌田です。

本記事では Dataverse for Teams 環境の廃止予定について、以下の Q1～Q6 の質問に回答する形でご説明します。

- [Q1: Dataverse for Teams 環境は、いつ使えなくなりますか？](#q1)
- [Q2: 2026 年 11 月 15 日以降、Teams では何ができなくなりましたか？](#q2)
- [Q3: 対象の環境は、どのように確認できますか？](#q3)
- [Q4: アプリやデータを残すには、何をすればよいですか？](#q4)
- [Q5: アップグレードには、容量やライセンスが必要ですか？](#q5)
- [Q6: アップグレードしない環境は、どうなりますか？](#q6)

<!-- more -->

## この記事でわかること

- 新規作成終了、停止、廃止の日付と、影響を受けない範囲
- 新規作成終了後に Teams でできなくなった操作と、今後の作成方法
- 管理センターで対象の環境と容量を確認する方法
- Dataverse へアップグレードする手順・変更点と、既存環境へソリューション移行する方法
- アップグレードに必要な容量とライセンスの考え方
- アップグレードしない環境の扱いと、関連する機能の廃止予定

<a id='q1'></a>

## 新規作成終了・停止・廃止の予定 (Q1)

【結論】変更は 3 段階で行われます。
新規作成は 2026 年 11 月 15 日に終了しました。
既存の環境を業務を止めずに利用し続ける場合は、停止日である 2027 年 9 月 15 日より前に Dataverse へアップグレードしてください。

Dataverse for Teams 環境は、Microsoft Teams のチームに紐づく Power Platform の環境です。
Teams の中でアプリやフロー、エージェントを作成すると、そのチーム用に自動で作成されていました。

| 日付 | 変更内容 | 利用への影響 |
| --- | --- | --- |
| 2026 年 11 月 15 日 | 新規作成終了 | 新しい Dataverse for Teams 環境を作成できなくなりました。 |
| 2027 年 9 月 15 日 | 停止 | Dataverse へアップグレードされていない環境が停止され、アプリ、フロー、エージェント、データを利用できなくなります。 |
| 2027 年 10 月 30 日 | 廃止 | アップグレードされていない環境が廃止され、アップグレードも行えなくなります。 |

【補足】2027 年 9 月 15 日に停止された後でも、廃止される 2027 年 10 月 30 日より前であれば Dataverse へのアップグレード自体は可能です。
ただし、停止中はアプリ、フロー、エージェント、データを利用できなくなるため、継続利用する環境は停止日の **2027 年 9 月 15 日より前** に対応してください。

**今回の廃止の影響を受けないもの**

- 2027 年 10 月 30 日より前に Dataverse へアップグレードした環境
- Microsoft Teams のその他の資産 (チーム本体、チャネル、チャット、SharePoint サイト、ファイルなど)
- 通常の Dataverse 環境で作成し、Microsoft Teams に追加したアプリ、フロー、エージェント

＜参考資料＞

- [Power Platform で予定されている重要な変更 (非推奨) - Dataverse for Teams 環境の廃止](https://learn.microsoft.com/ja-jp/power-platform/important-changes-coming#deprecation-of-microsoft-dataverse-for-teams-environments)
- [Teams 環境の Microsoft Dataverse について](https://learn.microsoft.com/ja-jp/power-platform/admin/about-teams-environment)

<a id='q2'></a>

## 新規作成終了後に Teams でできなくなった操作 (Q2)

【結論】Dataverse for Teams 環境がまだないチームでは、環境の作成を伴う操作ができなくなりました。
すでに環境があるチームでは、停止日の 2027 年 9 月 15 日まで既存のアプリやフロー、エージェントを引き続き利用できます。

これまで、次の操作を行うと Dataverse for Teams 環境が自動で作成されていました。

- チームで最初のアプリを作成する
- チームで最初のエージェントを作成する
- Teams のアプリ カタログから、Dataverse for Teams を使用するアプリをチームにインストールする

2026 年 11 月 15 日以降は、これらの操作を行っても新しい環境は作成されません。
この動作は、Teams アプリのアクセス許可ポリシーの設定に関係なく適用されます。
環境の作成を防ぐ目的でポリシーを構成していた場合も、設定を変更する必要はありません。

今後新しくアプリ、フロー、エージェントを作成して Teams で利用する場合は、通常の Dataverse 環境で作成し、Microsoft Teams に追加 (埋め込み) してください。
利用する環境については、組織の管理者にご相談ください。

＜参考資料＞

- [Power Platform で予定されている重要な変更 (非推奨) - Dataverse for Teams 環境の廃止](https://learn.microsoft.com/ja-jp/power-platform/important-changes-coming#deprecation-of-microsoft-dataverse-for-teams-environments)
- [Teams にアプリを埋め込む](https://learn.microsoft.com/ja-jp/power-apps/teams/embed-teams-app)

<a id='q3'></a>

## 対象の環境を確認する方法 (Q3)

【結論】Power Platform 管理センターの環境一覧で、種類が「Microsoft Teams」の環境が対象です。

管理者は、次の手順で対象の環境と利用状況をご確認ください。

1. Power Platform 管理センターで [管理] > [環境] を開きます。
2. [タイプ] が [Microsoft Teams] の環境に絞り込みます。
3. [最後のアクティビティ] 列などで現在も利用されているかを確認し、チームの所有者やアプリの利用者と相談のうえ、残す環境を決めます。

あわせて、Power Platform 管理センターの [ライセンス] > [キャパシティ アドオン] > [Microsoft Teams] タブから、各環境のストレージ使用量も確認できます。
アップグレードに必要な Dataverse 容量を見積もる際に活用してください。

使われていない環境は、Q6 のとおり、これまでと同じ仕組みで自動的に無効化・削除される場合があります。

＜参考資料＞

- [Teams 環境の Microsoft Dataverse について](https://learn.microsoft.com/ja-jp/power-platform/admin/about-teams-environment)
- [Power Platform で予定されている重要な変更 (非推奨) - Dataverse for Teams 環境の廃止](https://learn.microsoft.com/ja-jp/power-platform/important-changes-coming#deprecation-of-microsoft-dataverse-for-teams-environments)

<a id='q4'></a>

## アプリやデータを残すための対応 (Q4)

【結論】推奨される方法は、停止される前に対象の環境を Dataverse へアップグレードすることです。
別の選択肢として、アプリ、フロー、テーブルをソリューションとしてエクスポートし、既存の Dataverse 環境へ移行する方法もあります。

| 方法 | 対応内容 |
| --- | --- |
| Dataverse へアップグレードする (推奨) | 管理者が Power Platform 管理センターから環境をアップグレードします。アプリ、フロー、エージェント、データがそのまま保持されます。 |
| 既存の Dataverse 環境へソリューションを移行する | アプリ、フロー、テーブルの構成をソリューションとしてエクスポートし、既存の Dataverse 環境にインポートします。データも含めてそのまま残したい場合は、上のアップグレードをご利用ください。 |

### Dataverse へアップグレードする手順

アップグレードは、Power Platform 管理者などのテナントの管理者が、Power Platform 管理センターから行います。
チームの所有者や作成者は自分でアップグレードを実行できないため、利用を続けたい環境がある場合は管理者にアップグレードをご依頼ください。

1. Power Platform 管理センターで [管理] > [環境] を開きます。
2. アップグレードする Dataverse for Teams 環境を選択します。
3. [本番環境へのアップグレード] を選択し、表示される確認内容を確認して実行します。

アップグレード後の主な変更点は、次のとおりです。

| 項目 | アップグレード後 |
| --- | --- |
| アプリ、フロー、エージェント、データ | アップグレードした環境にそのまま残ります。 |
| アプリの実行 | Teams の中でも外でも実行できます。 |
| アプリやフローの編集 | Teams の中ではなく、Power Apps ポータル (`make.powerapps.com`) や Power Automate ポータル (`make.powerautomate.com`) で編集します。 |
| チームとの関係 | チームのライフサイクルから切り離されます。チームを削除しても環境は残ります。 |
| Microsoft 365 グループとの関連付け | 環境に関連付けられた Microsoft 365 グループを編集できるようになります。 |
| チームの所有者 | 環境のシステム管理者ロールが割り当てられ、Power Platform 管理センターから環境にアクセスできます。 |
| 容量 | 環境の使用量が、テナントの Dataverse 容量から消費されます。 |

【補足】アップグレードにあたっては、次の点にもご注意ください。

- アップグレードした環境を、Dataverse for Teams 環境に戻すことはできません。Q5 の容量とライセンスを確認してから実行してください。
- アップグレード実行中は一時的に編集や利用ができなくなるため、業務への影響が少ない時間帯での実施をご検討ください。

＜参考資料＞

- [Teams 環境の Microsoft Dataverse について - アップグレード プロセス](https://learn.microsoft.com/ja-jp/power-platform/admin/about-teams-environment#upgrade-process)
- [Dataverse for Teams と Dataverse の違い](https://learn.microsoft.com/ja-jp/power-apps/teams/data-platform-compare)
- [環境間でカスタマイズを移動する (ソリューションのエクスポート・インポート)](https://learn.microsoft.com/ja-jp/power-apps/teams/import-solution-in-teams)
- [Dataverse for Teams 環境をアップグレードする (Copilot Studio)](https://learn.microsoft.com/ja-jp/microsoft-copilot-studio/admin-upgrade-dataverse-teams)

<a id='q5'></a>

## 容量とライセンスの確認が必要です (Q5)

【結論】アップグレードには、テナントの Dataverse 容量の空きが必要です。
アップグレード後は、利用者に Power Apps、Power Automate、Copilot Studio のライセンスが必要です。

### 容量

テナントに、アップグレードする環境のサイズ以上の空き容量が必要です。
空き容量が足りない場合、アップグレードはブロックされ、エラー メッセージが表示されます。

Dataverse for Teams 環境の容量は、これまでテナントの Dataverse 容量とは別のプールで管理されていました。
アップグレード後は、環境の使用量がテナントの Dataverse 容量から消費されます。
複数の環境をアップグレードする場合は、Power Platform 管理センターの [ライセンス] > [キャパシティ アドオン] > [Microsoft Teams] タブで合計のサイズを事前にご確認ください。

### ライセンス

Dataverse for Teams 環境のアプリやフロー、エージェントは、対象の Microsoft 365 ライセンスに含まれる使用権で利用できました。
アップグレード後の環境では、この使用権では利用できません。
アプリ、フロー、エージェントを利用するユーザーに、Power Apps、Power Automate、Copilot Studio のライセンスが必要です。

必要なライセンスの種類と数は、利用するアプリ、フロー、エージェントによって異なります。
利用者の数を確認したうえで、アップグレード前にライセンスをご用意ください。

＜参考資料＞

- [Power Platform で予定されている重要な変更 (非推奨) - Dataverse for Teams 環境の廃止](https://learn.microsoft.com/ja-jp/power-platform/important-changes-coming#deprecation-of-microsoft-dataverse-for-teams-environments)
- [Teams 環境の Microsoft Dataverse について - 容量制限](https://learn.microsoft.com/ja-jp/power-platform/admin/about-teams-environment#capacity-limits)
- [Dataverse のストレージ容量について](https://jpdynamicscrm.github.io/blog/dataverse/capacity-basics-and-faq/)

<a id='q6'></a>

## アップグレードしない環境の扱い (Q6)

【結論】アップグレードしない環境は、2027 年 9 月 15 日に停止され、2027 年 10 月 30 日に廃止されます。
廃止された環境のアプリ、フロー、エージェント、データは利用できなくなります。

不要な環境は、特に操作を行わなくても廃止時に利用できなくなります。
なお、環境が停止・廃止されても、紐づいている Teams のチーム本体やチャネル、チャット、SharePoint サイト、ファイルには影響しません。
残したいアプリやデータがある場合は、Q4 のとおり停止前に Dataverse へアップグレードしてください。

停止日までは、これまでの仕組みも引き続き適用されます。

| 仕組み | 停止日までの動作 |
| --- | --- |
| チームの削除 | チームを削除すると、紐づく Dataverse for Teams 環境も削除されます。 |
| 非アクティブな環境の自動削除 | 90 日間操作がない環境は自動的に無効化され、さらに 30 日間操作がないと削除されます。 |

このため、利用頻度の低い環境は、2027 年 9 月 15 日より前に無効化・削除される場合があります。
残す環境は、早めにアップグレードをご検討ください。

また、Dataverse for Teams 環境に関連する次の機能も、別のスケジュールで段階的に廃止されます。

- **Teams の Power Platform データフロー**: 2026 年 9 月 1 日に新規作成が終了し、2026 年 12 月 1 日に既存データフローの更新が停止されました。2027 年 1 月 1 日以降、Teams および Power Apps Maker のエントリ ポイントが削除される予定です (Dataverse for Teams 以外のデータフローには影響ありません)。
- **Teams アプリの Copilot Studio**: エージェントの新規作成はすでに非サポートです。2027 年 1 月以降は Teams アプリでのエージェントの編集がサポートされなくなり、2027 年 2 月に Teams アプリ自体が利用できなくなる予定です。

Teams アプリの Copilot Studio で作成したエージェントを継続して編集・管理する場合も、環境のアップグレードを行い、Web 版の Copilot Studio (`copilotstudio.microsoft.com`) へ移行してください。

＜参考資料＞

- [非アクティブな Microsoft Dataverse for Teams 環境の自動削除について](https://jpdynamicscrm.github.io/blog/dataverse/environment-teams-inactive-auto-deletion/)
- [Dataverse for Teams 環境の自動作成と削除の仕組みまとめ](https://jpdynamicscrm.github.io/blog/dataverse/environment-teams-auto-creation-and-deletion/)
- [Power Platform 環境の自動削除](https://learn.microsoft.com/ja-jp/power-platform/admin/automatic-environment-cleanup)
- [Microsoft Teams の Power Platform データフロー (非推奨)](https://learn.microsoft.com/ja-jp/power-query/dataflows/dataflows-teams)
- [Dataverse for Teams 環境をアップグレードする (Copilot Studio)](https://learn.microsoft.com/ja-jp/microsoft-copilot-studio/admin-upgrade-dataverse-teams)

<a id='summary'></a>

## まとめ

- Dataverse for Teams 環境の新規作成は、2026 年 11 月 15 日に終了しました。
- アップグレードされていない環境は、2027 年 9 月 15 日に停止され、2027 年 10 月 30 日に廃止されます (Teams のチームやチャネル、SharePoint サイトなどには影響しません)。
- 残す環境は、停止前に管理者が Power Platform 管理センターから Dataverse へアップグレードするか、ソリューションを既存の Dataverse 環境へ移行してください。
- アップグレードには Dataverse 容量の空きが、アップグレード後の利用にはライセンスが必要です。
- 停止日までは、チームの削除や非アクティブによる環境の削除が引き続き行われます。

まずは管理者が対象の環境を一覧で確認し、残す環境を決めてください。
アンマネージド開発者環境の廃止については、[Power Apps 開発者環境の廃止予定と必要な対応ガイド](https://jpdynamicscrm.github.io/blog/powerplatform/unmanaged-developer-environments-deprecation-guide/) をご覧ください。
