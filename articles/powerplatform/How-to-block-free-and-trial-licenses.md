---
title: Power Automate/Power Apps の試用版・開発者プランを制御する方法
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

## 制限事項と確認事項
Power Apps の直接サインアップをすべて停止する場合は、Microsoft Entra ID の `AllowAdHocSubscriptions` 設定を変更する方法があります。この設定は Power Apps だけでなく、Microsoft のクラウド サービス全体のセルフサービス サインアップを停止します。詳細は[組織での Power Apps ライセンス管理](https://learn.microsoft.com/ja-jp/power-platform/admin/signup-question-and-answer#power-apps-sign-up)をご確認ください。

このコマンドレットが既存のアプリやフローに及ぼす個別の影響、およびライセンス変更の反映タイミングについては、最新の Microsoft Learn のコマンドレット説明に記載がありません。運用前に対象環境で確認してください。

参考情報：

- [PowerShell による試用版ライセンスのブロック](https://learn.microsoft.com/ja-jp/power-platform/admin/powerapps-powershell#block-trial-licenses-commands)
- [Power Apps の組織内でのサインアップ制御](https://learn.microsoft.com/ja-jp/power-platform/admin/signup-question-and-answer#power-apps-sign-up)
- [Power Automate サインアップ FAQ](https://learn.microsoft.com/ja-jp/power-automate/organization-q-and-a)
- [Remove-AllowedConsentPlans コマンドレット](https://learn.microsoft.com/powershell/module/microsoft.powerapps.administration.powershell/remove-allowedconsentplans?view=pa-ps-latest)
- [Get-AdminPowerAppLicenses コマンドレット](https://learn.microsoft.com/powershell/module/microsoft.powerapps.administration.powershell/get-adminpowerapplicenses?view=pa-ps-latest)

<br>

---
Hope to accelerate your business with Power Automate!
