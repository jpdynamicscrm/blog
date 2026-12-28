---
title: ブラウザー更新後に Dynamics 365 のレポートが白画面になる場合の対応
description: Edge や Chrome の XSLT サポート終了によって従来のレポートが白画面になる背景、XSLTEnabled ポリシーによる一時回避策、セキュリティ上の注意点とモダン機能への移行予定をご案内します。
date: 2026-12-28 12:30:00
tags:
  - Dataverse
  - Power Apps
  - Dynamics 365
  - Microsoft Edge
  - XSLT
categories:
  - [Dataverse]
  - [Power Apps, Model-driven app]
---

こんにちは、Power Platform サポート チームの 粟野 です。

ブラウザーを更新した後、Power Apps や Dynamics 365 でレポートを実行すると、表示領域が白くなる場合がございます。
本記事では、ブラウザーの XSLT サポート終了による影響と、一時的な回避策をご案内します。

この変更については、2026 年 12 月 15 日公開の Microsoft 365 管理センターのメッセージ センターでもご案内しています。
管理者の方は、[MC1592704](https://admin.cloud.microsoft/?#/MessageCenter/:/messages/MC1592704) をご確認ください。
メッセージの閲覧には権限が必要です。

> [!IMPORTANT]
> 本記事の対応は、ブラウザーの XSLT 機能に依存する従来の画面を対象としています。
> レポートが白画面になるすべての事象に該当するわけではありません。
> 回避策は一時的なものであり、モダン機能への移行や、オンプレミス環境向けパッチの適用が必要です。

## 目次

- [どのような症状が発生するか](#symptoms)
- [原因と影響を受ける機能](#cause)
- [Windows の Edge で XSLT を一時的に再有効化する](#workaround)
- [設定を元に戻す方法](#restore)
- [セキュリティ上の注意点](#security)
- [恒久対応と一時回避策の期限](#migration)
- [まとめ](#summary)

<h2 id="symptoms">どのような症状が発生するか</h2>

レポート一覧で対象を選択して [レポートの実行] を選択すると、レポート ビューアーへ遷移しても、本文が表示されない場合がございます。
[ファイル] や [ヘルプ] のみが表示され、表示領域が白くなることがございます。

開発者ツールの [コンソール] に、次のエラーが記録される場合がございます。

```text
Uncaught ReferenceError: ActiveXObject is not defined
```

![レポートの表示領域が白くなり、コンソールの CrashReport に ActiveXObject is not defined が記録された例](./legacy-report-viewer-xslt-workaround/report-viewer-activex-error.png)

上の画像は、レポートの表示領域が白くなり、開発者ツールの [コンソール] にエラーが記録された例です。
環境を特定する情報はマスクしています。

呼び出し履歴に `Mscrm.XslTemplate.createProcessor` が含まれる場合は、XSLT の処理経路で発生していることを確認できます。
エラー情報が `CrashReport` 内に出力されることもあるため、コンソールをエラーレベルだけに絞ると見落とす場合がございます。

ただし、白画面やこのエラーだけで原因を確定することはできません。
ブラウザーのバージョン、XSLT の利用可否、同じレポートでの再有効化前後の動作を併せて確認してください。

＜参考資料＞

- [Power Platform 管理センターの既知の問題 6841226](https://admin.powerplatform.microsoft.com/support/knownissues/6841226)

<h2 id="cause">原因と影響を受ける機能</h2>

XSLT は、XML 形式のデータを HTML などの別の形式に変換するための言語です。
Dynamics 365 の従来の Web Client の一部機能は、ブラウザー内の XSLT 処理機能に依存しています。

Web Client は、統一インターフェイス (Unified Interface) より前の画面方式を指します。
統一インターフェイスのアプリから開いても、一部の遷移先では従来の画面・処理が使用されます。

ブラウザーの更新で XSLT が既定で使えなくなると、これらの画面が空白になったり、一部しか表示されなくなったりする場合がございます。

| ブラウザー | Stable チャネルで XSLT が既定で使えなくなるバージョン |
|---|---|
| Microsoft Edge | 159 (2026 年 12 月 10 日公開) |
| Google Chrome | 158 (2026 年 11 月 17 日予定として廃止計画に記載) |

影響を受ける従来の機能には、次のものがございます。
対象はこの一覧に限りません。

- 従来の高度な検索
- 従来のフォーム エディター
- レポート ビューアーとレポート ウィザード
- ダッシュボード エディター
- リアルタイム ワークフロー エディター
- 従来のセキュリティ ロール エディター

なお、XSLT と ActiveX は別の技術です。
エラーに `ActiveXObject` と表示されても、ActiveX や Internet Explorer モードの有効化を求めるものではありません。

＜参考資料＞

- [Microsoft Edge Stable チャネルのリリースノート (英語)](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-relnote-stable-channel)
- [Chrome の XSLT 廃止計画 (英語)](https://developer.chrome.com/docs/web-platform/deprecating-xslt)
- [Power Platform 管理センターの既知の問題 6841226](https://admin.powerplatform.microsoft.com/support/knownissues/6841226)

<h2 id="workaround">Windows の Edge で XSLT を一時的に再有効化する</h2>

モダン版への移行をすぐに行えない機能には、`XSLTEnabled` ポリシーによる再有効化を、一時的な回避策としてご案内しています。
以下は Windows の Microsoft Edge 用の手順です。
Chrome には適用されません。

> [!WARNING]
> 以下は端末単位の管理ポリシーを変更します。
> 組織で管理されている端末では、端末管理者およびセキュリティ管理部門に適用可否をご確認ください。
> 変更前の設定を控え、対象端末と適用期間を限定してください。

### 1. 現在の設定を確認する

Edge のアドレス バーに `edge://policy` と入力します。
`XSLTEnabled` を検索し、既存の設定値と適用状態を確認します。

項目が表示されない場合は、[値のないポリシーを表示] を選択します。
[設定されていません。] と表示されている場合は、ポリシーによる有効・無効の指定がございません。
この画面は適用状況の確認用で、値を直接編集することはできません。

### 2. 管理者 PowerShell で設定する

PowerShell を管理者として起動し、次を実行します。
既存の `XSLTEnabled` がある場合は上書きされます。

```powershell
$path = 'HKLM:\SOFTWARE\Policies\Microsoft\Edge'
New-Item -Path $path -Force -ErrorAction Stop | Out-Null
New-ItemProperty -Path $path -Name 'XSLTEnabled' `
    -PropertyType DWord -Value 1 -Force -ErrorAction Stop
```

このコマンドは、設定先のレジストリ キーを作成し、`XSLTEnabled` を DWORD 型の `1` (有効) に設定します。

レジストリ エディターで設定する場合は、次のキーに `XSLTEnabled` という [DWORD (32 ビット) 値] を作成し、値のデータを `1` にします。
Windows が 64 ビットでも DWORD (32 ビット) を選択します。

```text
HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Microsoft\Edge
```

### 3. Edge への適用とレポートの動作を確認する

1. 同じ Edge プロファイルで `edge://policy` を開き、[ポリシーの再読み込み] を選択します。
2. `XSLTEnabled` の値が `true` で、状態にエラーがないことを確認します。
3. 作業を保存し、Edge を終了して起動し直します。
4. レポート一覧から同じレポートを新しく実行します。

レジストリへの設定成功と、Edge への適用、レポートの復旧は分けて確認してください。
表示済みのレポート画面が残っているだけでは、変更後の動作を比較できません。

＜参考資料＞

- [Microsoft Edge の XSLTEnabled ポリシー (英語)](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/xsltenabled)
- [Power Platform 管理センターの既知の問題 6841226](https://admin.powerplatform.microsoft.com/support/knownissues/6841226)

<h2 id="restore">設定を元に戻す方法</h2>

変更前にポリシーが未設定だった場合は、追加した値を削除します。
管理者 PowerShell で次を実行してください。

```powershell
Remove-ItemProperty -Path 'HKLM:\SOFTWARE\Policies\Microsoft\Edge' `
    -Name 'XSLTEnabled' -ErrorAction Stop
```

変更前に値があった場合は、その値に戻します。
組織の管理ポリシーで設定した場合は、同じ管理方法で変更してください。

一方、XSLT を明示的に無効化する場合は、値を `0` に設定します。

```powershell
Set-ItemProperty -Path 'HKLM:\SOFTWARE\Policies\Microsoft\Edge' `
    -Name 'XSLTEnabled' -Value 0 -ErrorAction Stop
```

`0` (`false`) と未設定は異なります。
未設定の場合はブラウザーの既定の構成などに従いますが、`false` は XSLT を明示的に無効化します。

変更後はポリシーを再読み込みし、Edge を起動し直してください。
無効化すると、従来の機能がもう一度表示できなくなる場合がございます。

＜参考資料＞

- [Microsoft Edge の XSLTEnabled ポリシー (英語)](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/xsltenabled)

<h2 id="security">セキュリティ上の注意点</h2>

再有効化すると、無効化されていた XSLT 処理機能が利用できるようになります。
その分、無効の状態と比べて攻撃対象となる処理が増えます。

Chrome の開発者向け資料では、廃止理由として、XSLT の処理ライブラリにおける過去のメモリ安全性の脆弱性と、信頼できない Web コンテンツを処理するリスクを説明しています。
処理系に悪用できる脆弱性がある場合は、細工されたコンテンツによってクラッシュやコード実行につながるおそれがございます。
ただし、過去の脆弱性が掲載されていることだけで、現在使用している Edge に同じ脆弱性が残っているとは判断できません。

また、`XSLTEnabled` は Dynamics 365 のサイトだけを許可する設定ではありません。
適用先のブラウザー プロファイルでは、ほかのサイトでも XSLT が利用できるようになります。

適用前に、次の条件をセキュリティ管理部門と確認してください。

- 対象端末と適用期間
- 業務上必要なアクセス先と、不要なサイトへのアクセス制限
- ブラウザーの更新状況と保護機能
- 回避策を使用しない場合の業務影響

実環境でのリスク評価と適用可否は、これらの条件を踏まえてご判断ください。

＜参考資料＞

- [Chrome が XSLT を廃止する理由 (英語)](https://developer.chrome.com/docs/web-platform/deprecating-xslt)
- [Microsoft Edge の XSLTEnabled ポリシー (英語)](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/xsltenabled)

<h2 id="migration">恒久対応と一時回避策の期限</h2>

オンラインとオンプレミスでは、ご案内している対応が異なります。

### Power Apps と Dynamics 365 (オンライン)

影響を受ける従来の機能は廃止に向けたものであり、従来版の更新ではなくモダン機能への移行をご案内しています。

| 従来の機能 | 移行先 |
|---|---|
| 高度な検索 | モダンの高度な検索 |
| フォーム エディター | フォーム デザイナー |
| ロール管理などの設定 | Power Platform 環境設定アプリ |
| ダッシュボード エディター、レポート ビューアー、レポート ウィザード | モダン版の提供を待つ間は一時回避策を使用 |

MC1592704 では、モダンの代替機能を **2027 年 5 月までに提供する予定**とご案内しています。
具体的な利用開始日や移行手順は、今後の案内をご確認ください。
自動的に切り替わることや、既存のレポートを変更せずに利用できることを、この予定だけで保証するものではありません。

従来の高度な検索からの移行については、[こちらの記事](../model-driven-app-modern-advanced-find/)でも説明しています。

### Dynamics 365 Customer Engagement (オンプレミス)

2026 年 12 月 15 日公開の MC1592704 では、**2027 年 3 月までにパッチを提供する予定**とご案内しています。
提供までの間は、一時回避策の使用をご案内しています。
パッチの対象バージョンや適用手順は、今後の案内をご確認ください。

### 一時回避策の期限

ブラウザー側の計画では、Edge は **176**、Chrome は **176 (2027 年 8 月 17 日予定)** で、ポリシーなどによる XSLT の延長措置も終了する予定です。
ポリシーを設定したままでも、ブラウザーから機能が削除された後は、この回避策を継続できません。
延長措置が終了する前に、モダン機能への移行などの対応が必要です。

＜参考資料＞

- [メッセージ センター MC1592704 (管理者権限が必要)](https://admin.cloud.microsoft/?#/MessageCenter/:/messages/MC1592704)
- [Power Platform 管理センターの既知の問題 6841226](https://admin.powerplatform.microsoft.com/support/knownissues/6841226)
- [Microsoft Edge Stable チャネルのリリースノート (英語)](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-relnote-stable-channel)
- [Chrome の XSLT 廃止計画 (英語)](https://developer.chrome.com/docs/web-platform/deprecating-xslt)

<h2 id="summary">まとめ</h2>

- ブラウザーの XSLT サポート終了により、従来のレポートなどが白画面になる場合がございます。
- `XSLTEnabled` による再有効化は一時的な回避策です。
- 適用前に、セキュリティ上の背景と端末の運用条件を確認してください。
- オンラインではモダン機能への移行、オンプレミスでは提供予定のパッチの適用が必要です。
- 回避策の期限を見据え、利用中の従来の機能を確認してください。

<h2 id="notice">注意事項</h2>

本記事は 2026 年 12 月 28 日時点で確認した情報に基づきます。
提供時期は予定であり、変更される場合がございます。
特に製品の提供予定については、メッセージ センターの最新の通知をご確認ください。
