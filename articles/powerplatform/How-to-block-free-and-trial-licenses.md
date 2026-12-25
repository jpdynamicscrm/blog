---
title: Power Automate/Power Appsの試用版・無償版を利用不可にする方法
description: Power Automate および Power Apps の無償版・試用版ライセンスのセルフサービス利用を組織で制限・ブロックするための PowerShell モジュール導入と設定手順・FAQ を解説します。
date: 2021-08-31 11:30:00
updated: 2026-12-16
tags:
  - Power Platform
  - Governance
  - License  
categories:
  - [Power Platform Admin Center]
  - [Power Automate]
  - [Power Apps]
---

こんにちは、Power Platform サポートチームの網野です。

<br>
今回は、Power Automate と Power Apps の試用版・開発者プランのセルフサービス登録を、同意プランの種類ごとに制限する方法をご案内します。<br>
<br>

## 対象となる同意プラン
コマンドは、指定した種類の同意プランにのみ影響します。対象となる同意プランには Internal と Viral の 2 種類があります。<br>

- Internal：Power Apps、Power Automate、または Power Automate for desktop からユーザーがサインアップできる試用版または開発者プラン<br>
- Viral (アドホック サブスクリプション)：`https://signup.microsoft.com` からユーザーがサインアップできる試用版

管理者は Microsoft Entra ID または Microsoft 365 管理センターからユーザーにライセンスを割り当てることができます。

参考情報：[試用版ライセンスのブロック コマンド](https://learn.microsoft.com/ja-jp/power-platform/admin/powerapps-powershell#block-trial-licenses-commands)

## 事前準備
### PowerShell モジュールのインストール
1. Power Apps の PowerShell モジュールを [こちらの手順](https://learn.microsoft.com/ja-jp/power-platform/admin/powerapps-powershell#module-installation-and-sign-in) に従ってインストールします。

### 現在の設定を確認<br>
1. 以下のコマンドを実行し、テナントで許可されている同意プランの種類を確認します。<br>
   ```powershell 
   Get-AllowedConsentPlans
   ```
   ※結果に `Internal` と `Viral` の両方が含まれる場合は、両方の種類の同意プランが許可されています。<br>
    ![](./How-to-block-free-and-trial-licenses/get-allowed-consent-plans.png)<br>
   ※結果に対象の種類が含まれない場合、その種類の同意プランは許可されていません。<br>
    ![](./How-to-block-free-and-trial-licenses/get-allowed-consent-plans-false.png)<br>
<br>
1. ライセンス一覧を表示するコマンドを実行し、テナント内に無償版、試用版ライセンスを利用しているユーザーがいるかどうかを確認します。<br>
   ```powershell 
   Get-AdminPowerAppLicenses -OutputFilePath <ファイルパス＋ファイル名>
   ```
   この CSV には Power Platform サービスにアクセスしたユーザーのライセンスが含まれます。サービスにアクセスしたことがないユーザーのライセンスは含まれない場合があります。また、最近サービスにアクセスしていないユーザーでは、Microsoft Entra ID でのライセンス割り当ての変更が反映されるまで最大 7 日かかることがあります。詳細は [Get-AdminPowerAppLicenses の説明](https://learn.microsoft.com/powershell/module/microsoft.powerapps.administration.powershell/get-adminpowerapplicenses?view=pa-ps-latest) を参照してください。

## コマンドの実行
以下のコマンドを実行すると、Internal および Viral の同意プランをテナントから削除し、これらの種類の同意プランの新規作成をブロックします。
```powershell 
Remove-AllowedConsentPlans -Types "Internal"
Remove-AllowedConsentPlans -Types "Viral"
```
以下のように確認メッセージが表示されるので、"y" と入力し、Enter キーを押してください。
   ![](./How-to-block-free-and-trial-licenses/confirmation-message.png)<br>

<br>
試用版、無償版の利用を許可する場合は、以下のコマンドを実行してください。

```powershell 
Add-AllowedConsentPlans -Types "Internal"
Add-AllowedConsentPlans -Types "Viral"
```

## 実行結果
ライセンスを持たないアカウントで Power Automate ポータルへ接続を試みます。

   ![](./How-to-block-free-and-trial-licenses/power-automate-portal.png)<br>
   以下のようにエラーが表示され、ポータル画面へアクセスすることができません<br>
   ![](./How-to-block-free-and-trial-licenses/error1.png)<br>

## 既知の問題と制限事項
試用版ライセンスのブロックは、テナントでのアプリ作成そのものをブロックするものではありません。ライセンス状況を確認するには、以下のコマンドを実行してください。なお、この CSV にはサービスにアクセスしたユーザーのみが含まれ、ライセンス割り当ての変更が反映されるまで最大 7 日かかることがあります。<br>
 ```powershell 
  Get-AdminPowerAppLicenses -OutputFilePath <ファイルパス＋ファイル名>
 ```

## FAQ
### Q. コマンド実行前に取得された無償版、試用版のライセンスはどうなるのか
   `Remove-AllowedConsentPlans` は、指定した種類の同意プランをテナントから削除し、その種類のプランが新たに作成されることをブロックします。ユーザーに割り当て済みの個々のライセンスへの影響は、対象となるライセンスや利用状況を確認してください。[コマンドレットの説明](https://learn.microsoft.com/ja-jp/powershell/module/microsoft.powerapps.administration.powershell/remove-allowedconsentplans?view=pa-ps-latest) を参照してください。<br>
   <br>
### Q. コマンド実行前に有償ライセンスや Office 365 / Microsoft 365 付帯ライセンスが付与されている場合はどうなるのか
   有償ライセンスや Office 365 / Microsoft 365 付帯ライセンスには影響を与えませんので、引き続きご利用いただけます。<br>
   <br>
### Q. コマンド実行後に有償ライセンスの購入に影響は与えるか
   有償ライセンスには影響を与えませんので、引き続き購入いただけます。<br>
   <br>
### Q. 試用版ライセンスをブロックすると、テナントでのアプリ作成もブロックされますか。
   いいえ。試用版ライセンスのブロックは、テナントでのアプリ作成をブロックしません。アプリの実行には適切なライセンスが必要です。詳細は [組織内の Power Apps ライセンスの管理](https://learn.microsoft.com/ja-jp/power-platform/admin/signup-question-and-answer#power-apps-sign-up) を参照してください。
   <br>
### Q. コマンド実行前に「無償版」ライセンスで作成したフローやアプリはどうなるのか
   フローやアプリは削除されず残り続けます。<br>
   <b>＜Power Apps＞</b>
   アプリを実行するユーザーに Office 365 / Microsoft 365 付帯ライセンスなど他の Power Apps のライセンスが付与されている場合は、コマンド実行前と変わらずアプリの実行を行うことができます。他の Power Apps のライセンスが付与されていない場合はアプリを実行できなくなります。<br>なお、Power Apps はアプリの実行時にライセンスを必要とする製品となっておりますため、コマンド実行後にもアプリの作成・編集は可能となります。
   <br> 
   <b>＜Power Automate＞</b>
   作成者が試用版ライセンスを使用していたプレミアム フローなどは、ライセンス適用の対象となる場合があります。対象フローの管理者には通知され、通知から 90 日以内の是正が必要です。通知から 180 日後にはフロー停止を含む強制措置が行われる場合があります。詳細は [プレミアム フローのライセンス適用](https://learn.microsoft.com/ja-jp/power-platform/admin/power-automate-licensing/when-flows-are-turned-off) を参照してください。
   <br>
   
### Q. コマンド実行前に「試用版」ライセンスで作成したフローやアプリはどうなるのか
   フローやアプリは削除されず残り続けます。<br>
   <b>＜Power Apps＞</b>
   アプリを実行するユーザーに [Power Apps の有償ライセンス](https://powerapps.microsoft.com/ja-jp/pricing/)が付与されている場合は、コマンド実行前と変わらずアプリの実行を行うことができます。<br>なお、Power Apps はアプリの実行時にライセンスを必要とする製品となっておりますため、コマンド実行後にも<u><b>アプリの作成・編集は可能</b></u>となります。<br>ただし、作成・編集ユーザーに Power Apps の有償ライセンスが付与されていない場合、ゲートウェイなど一部のプレミアム機能がご利用いただけない可能性がございます。<br>[Microsoft Learn の説明](https://learn.microsoft.com/ja-jp/power-platform/admin/about-powerapps-perapp)では、ゲートウェイを使用する接続を作成するときに試用版の開始を求められるケースについて案内されています。<br>最新の動作については公開情報及び、製品動作をご確認ください。
   <br>
   <b>＜Power Automate＞</b>
   [フローの編集]
     <u>作成者</u>に [Power Automate の有償ライセンス](https://flow.microsoft.com/ja-jp/pricing/)が付与されている場合は、コマンド実行前と変わらずフローの編集を行うことができます。<br>作成者が試用版ライセンスを使用していたプレミアム フローなどは、ライセンス適用の対象となる場合があります。対象フローの管理者には通知され、通知から 90 日以内の是正が必要です。通知から 180 日後にはフロー停止を含む強制措置が行われる場合があります。詳細は [プレミアム フローのライセンス適用](https://learn.microsoft.com/ja-jp/power-platform/admin/power-automate-licensing/when-flows-are-turned-off) を参照してください。<br>
     ※ Power Apps トリガーの場合は、Power Apps の有償ライセンスのみで Power Automate の有償ライセンスが必要な機能をご利用できます。

   [フローの実行]
   <u>実行者に有償ライセンス</u>が必要となります。実行者が有償ライセンスを持たない場合は、フローを実行することができなくなります。
   - 自動化フロー
     フローの実行者は作成者となるため、<u><b>作成者</b></u>に Power Automate の有償ライセンスが必要です。
   - ボタンフローなどの手動フロー
     <u><b>フロー実行者</b></u>に Power Automate の有償ライセンスが必要です。
   - Power Apps トリガー
     <u><b>Power Apps 実行者</b></u>に <u><b>Power Apps</b></u> の有償ライセンスが必要です。
     Power Automate の使用権は Power Apps の有償ライセンスに含まれているため、Power Automate のライセンスは必要ありません。<br>

### Q. コマンド実行すると他の製品には影響を与えないか
   Power Automate、Power Apps の無償版、試用版のみに影響があります。<br>
   <br>

<br>

---
Hope to accelerate your business with Power Automate!
