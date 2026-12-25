---
title: Power Automate/Power Appsの試用版・無償版を利用不可にする方法
description: Power Apps と Power Automate の試用版・同意プランを制御する PowerShell コマンドレットの導入・設定手順と、制御範囲やライセンス確認時の注意点を解説します。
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
今回はよく寄せられるお問い合わせの一つ、Power Automate、Power Apps の無償版・試用版を利用不可にする方法についてご案内いたします。<br>
<br>

> [!IMPORTANT] 
> 本記事では、Power Platform の同意プランを制御する PowerShell コマンドレットを説明します。Power Automate Free ライセンスやアプリ・フローの利用制御とは異なるため、各制御の範囲をご確認ください。

---

<br>

<a id='anchor-license'></a>
<a id='anchor-license-type'></a>

## 対象となる同意プラン
`Remove-AllowedConsentPlans` コマンドレットは、指定した種類の同意プランをテナントから削除し、その種類の同意プランがテナント内で作成されることをブロックします。指定していない種類には影響しません。

- **Internal**：Power Apps、Power Automate、Power Automate for desktop のポータルからユーザーが自分で登録できる試用版または開発者プラン
- **Viral**：`https://signup.microsoft.com` からユーザーが自分で登録できる試用版。管理者は Microsoft Entra ID または Microsoft 365 管理センターからユーザーに割り当てることができます。

> [!NOTE]
> Power Automate Free ライセンスは追跡目的でのみ使用されます。このライセンスを有効または無効にしてもフローの作成可否には影響せず、サインインすると再び有効になります。また、試用版ライセンスのブロックは Power Apps アプリの作成をブロックしません。

<a id='anchor-preparation'></a>

## 事前準備
### PowerShell モジュールのインストール
1. Power Apps の PowerShell モジュールを [こちらの手順](https://learn.microsoft.com/ja-jp/power-platform/admin/powerapps-powershell#module-installation-and-sign-in) に従ってインストールします。

### 現在の設定を確認<br>
1. 以下のコマンドを実行し、同意プランの種類が許可されているかどうか確認します。<br>
   ```powershell
   Get-AllowedConsentPlans
   ```
   ※Internal と Viral のライセンスが共に有効である場合 (＝無償版、試用版が利用可能な状態)<br>
    ![](./How-to-block-free-and-trial-licenses/get-allowed-consent-plans.png)<br>
   ※Internal と Viral のライセンスが共に無効である場合 (＝無償版、試用版が利用不可の状態)<br>
    ![](./How-to-block-free-and-trial-licenses/get-allowed-consent-plans-false.png)<br>
<br>
1. ライセンス一覧を CSV に出力します。<br>
   ```powershell 
   Get-AdminPowerAppLicenses -OutputFilePath <ファイルパス＋ファイル名>
   ```
   このコマンドの CSV には、Power Platform サービスにアクセスしたことがあるユーザーのライセンスのみが含まれます。サービスにアクセスしていないユーザーの割り当て済みライセンスは含まれず、最近アクセスしていないユーザーのライセンス情報は反映まで最大 7 日かかる場合があります。

<a id='anchor-command'></a>

## コマンドの実行
以下のコマンドを実行し、指定した種類の同意プランを削除して新規作成をブロックします。
```powershell 
Remove-AllowedConsentPlans -Types "Internal"
Remove-AllowedConsentPlans -Types "Viral"
```
これらのコマンドは、Internal と Viral の同意プランを削除し、テナント内での新規作成をブロックします。両方をブロックする必要がない場合は、対象の種類だけを指定してください。
以下のように確認メッセージが表示されるので、"y" と入力し、Enter キーを押してください。
   ![](./How-to-block-free-and-trial-licenses/confirmation-message.png)<br>

<br>
ブロックした種類の同意プランを再び許可する場合は、下記のコマンドを実行してください。

```powershell 
Add-AllowedConsentPlans -Types "Internal"
Add-AllowedConsentPlans -Types "Viral"
```

<a id='anchor-result'></a>

## 実行結果
以下は記事作成時の確認画像です。現在の画面表示や動作を示すものではありません。

   ![](./How-to-block-free-and-trial-licenses/power-automate-portal.png)<br>
   ![](./How-to-block-free-and-trial-licenses/error1.png)<br>

<a id='anchor-faq'></a>

## 既知の問題と制限事項
コマンド実行後、Microsoft 365 管理センターからライセンス付与状況を確認すると無償版・試用版のライセンスが付与されているように見える場合がありますが、内部的には無償版・試用版のライセンスが無効化されております。<br>
無効化作業をした後のライセンス状況の確認は、以下の「テナント内のユーザーとライセンスの一覧を確認するコマンド」にてご確認ください。<br>
 ```powershell
  Get-AdminPowerAppLicenses -OutputFilePath <ファイルパス＋ファイル名>
 ```
この CSV には Power Platform サービスにアクセスしたことがあるユーザーのライセンスのみが含まれます。サービスにアクセスしていないユーザーは含まれず、最近アクセスしていないユーザーのライセンス変更は反映まで最大 7 日かかる場合があります。

なお、上記コマンドレットが既存のアプリやフローに及ぼす影響、および保存済みの画面表示については、最新の Microsoft Learn では確認できない記述が含まれています。従来のサポートブログの知見として以下の FAQ を残しています。最新の動作は運用前に対象環境で確認してください。

## FAQ
### Q. コマンド実行前に取得された無償版、試用版のライセンスはどうなるのか
   コマンド実行時に付与済みのライセンスがはく奪され、利用できなくなります。<br>
   <br>
### Q. コマンド実行前に有償ライセンスや Office 365 / Microsoft 365 付帯ライセンスが付与されている場合はどうなるのか
   有償ライセンスや Office 365 / Microsoft 365 付帯ライセンスには影響を与えませんので、引き続きご利用いただけます。<br>
   <br>
### Q. コマンド実行後に有償ライセンスの購入に影響は与えるか
   有償ライセンスには影響を与えませんので、引き続き購入いただけます。<br>
   <br>
### Q. コマンド実行後にもPower Apps への接続が可能です。またアプリの作成と編集もできましたが、制御することはできないのでしょうか。
   Power Apps は "アプリの実行時" にライセンスの有無が確認される製品となっております。<br>そのため、Power Apps へのアクセス、アプリの作成・編集はライセンスを所持していないユーザーでも可能となっており、ライセンスの付与の有無で制御することはできません。
   <br>
### Q. コマンド実行前に「無償版」ライセンスで作成したフローやアプリはどうなるのか
   フローやアプリは削除されず残り続けます。<br>
   <b>＜Power Apps＞</b>
   アプリを実行するユーザーに Office 365 / Microsoft 365 付帯ライセンスなど他の Power Apps のライセンスが付与されている場合は、コマンド実行前と変わらずアプリの実行を行うことができます。他の Power Apps のライセンスが付与されていない場合はアプリを実行できなくなります。<br>なお、Power Apps はアプリの実行時にライセンスを必要とする製品となっておりますため、コマンド実行後にもアプリの作成・編集は可能となります。
   <br>
   <b>＜Power Automate＞</b>
   作成者に Office 365 / Microsoft 365 付帯ライセンス など他の Power Automate のライセンスが付与されている場合は、コマンド実行前と変わらずフローの編集・実行を行うことができます。<br>作成者に Power Automate のライセンスが一つも付与されていない場合は、バックグラウンド処理にてフローがオフになります。
   <br>

### Q. コマンド実行前に「試用版」ライセンスで作成したフローやアプリはどうなるのか
   フローやアプリは削除されず残り続けます。<br>
   <b>＜Power Apps＞</b>
   アプリを実行するユーザーに [Power Apps の有償ライセンス](https://powerapps.microsoft.com/ja-jp/pricing/)が付与されている場合は、コマンド実行前と変わらずアプリの実行を行うことができます。<br>なお、Power Apps はアプリの実行時にライセンスを必要とする製品となっておりますため、コマンド実行後にも<u><b>アプリの作成・編集は可能</b></u>となります。<br>ただし、作成・編集ユーザーに Power Apps の有償ライセンスが付与されていない場合、ゲートウェイなど一部のプレミアム機能がご利用いただけない可能性がございます。<br>[こちらの公開情報](https://learn.microsoft.com/ja-jp/power-platform/admin/about-powerapps-perapp#for-users-expected-to-use-a-power-apps-per-app-plan-why-are-users-that-use-an-app-shared-with-them-prompted-to-start-a-power-apps-trial)にもございます通り、この制限は最終的には削除される予定です。<br>最新の動作については公開情報及び、製品動作をご確認ください。
   <br>
   <b>＜Power Automate＞</b>
   [フローの編集]
     <u>作成者</u>に [Power Automate の有償ライセンス](https://flow.microsoft.com/ja-jp/pricing/)が付与されている場合は、コマンド実行前と変わらずフローの編集を行うことができます。<br>作成者に Power Automate の有償ライセンスが付与されていない場合は、プレミアム コネクタなど有償ライセンスが必要な機能がご利用できなくなります。また、作成者が有償ライセンスを持たず、有償ライセンスが必要な機能を利用しているフローはバックグラウンド処理にてフローがオフになります。<br>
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

### Q. Power Apps の直接サインアップを制限するにはどうすればよいか
   Microsoft Graph PowerShell を使用して、Microsoft Entra ID のメールベースのサブスクリプションのサインアップ設定を変更します。この設定は Power Apps 専用ではありません。
   ```powershell
   Import-Module Microsoft.Graph.Identity.SignIns
   Connect-MgGraph -Scopes "Policy.ReadWrite.Authorization"
   Update-MgPolicyAuthorizationPolicy -AllowedToSignUpEmailBasedSubscriptions:$false
   ```
   この設定はメールベースのサブスクリプションへのサインアップを制御します。既存のユーザーに割り当て済みのライセンスを取り消す設定ではありません。詳細は[PowerShell による試用版ライセンスのブロック](https://learn.microsoft.com/ja-jp/power-platform/admin/powerapps-powershell#block-trial-licenses-commands)をご確認ください。

参考情報：

- [PowerShell による試用版ライセンスのブロック](https://learn.microsoft.com/ja-jp/power-platform/admin/powerapps-powershell#block-trial-licenses-commands)
- [Power Apps の組織内でのサインアップ制御](https://learn.microsoft.com/ja-jp/power-platform/admin/signup-question-and-answer#power-apps-sign-up)
- [Power Automate サインアップ FAQ](https://learn.microsoft.com/ja-jp/power-automate/organization-q-and-a)
- [Remove-AllowedConsentPlans コマンドレット](https://learn.microsoft.com/powershell/module/microsoft.powerapps.administration.powershell/remove-allowedconsentplans?view=pa-ps-latest)
- [Get-AdminPowerAppLicenses コマンドレット](https://learn.microsoft.com/powershell/module/microsoft.powerapps.administration.powershell/get-adminpowerapplicenses?view=pa-ps-latest)
- [Update-MgPolicyAuthorizationPolicy コマンドレット](https://learn.microsoft.com/powershell/module/microsoft.graph.identity.signins/update-mgpolicyauthorizationpolicy?view=graph-powershell-1.0)

<br>

---
Hope to accelerate your business with Power Automate!
