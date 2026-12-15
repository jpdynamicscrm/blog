---
title: Power Apps キャンバス アプリ お問い合わせの際の情報取得手順
description: Power Apps キャンバス アプリについてサポートへお問い合わせいただく際に、迅速な調査のためにご提供いただきたいエラー情報・アプリ チェッカー・バージョン等の取得手順をまとめています。
date: 2023-03-31 00:00
tags:
  - Power Apps
  - Canvas app
  - 情報採取
  - お問い合わせ全般
categories:
  - [Power Apps, Canvas app]
---

# はじめに
こんにちは、Power Platform サポートの大友、竹内、原です。  

本記事では、キャンバス アプリのトラブルシューティングを行うにあたって、必要となる情報の取得手順をご説明します。

<!-- more -->
# 目次
1. [概要](#anchor-intro)
1. [情報取得手順詳細](#anchor-how-to-collect)
   1. [事象の発生状況](#anchor-about-situation)
   1. [事象発生時のエラーメッセージや画面キャプチャ・動画](#anchor-about-screencapture)
      - [エラーメッセージや画面キャプチャ](#anchor-errormessage-image)
      - [動画](#anchor-video)
   1. [アプリ チェッカーのエラーメッセージ　※編集中のみ](#anchor-about-appchecker)
   1. [Power Apps バージョン](#anchor-about-versions)
      - [キャンバス アプリ 編集時](#anchor-about-versions-edit)
      - [キャンバス アプリ 実行時](#anchor-about-versions-play)
   1. [Power Apps モニターログ](#anchor-about-monitorlog)
      - [キャンバス アプリ 編集時](#anchor-about-monitorlog-edit)
      - [キャンバス アプリ 実行時 (Webブラウザ) ](#anchor-about-monitorlog-web-play)
      - [キャンバス アプリ 実行時 (Power Appsモバイル アプリ) ](#anchor-about-monitorlog-mobile-play)
        - [メーカー (アプリ作成者) 以外のユーザーを監視する場合](#anchor-about-monitorlog-mobile-play-other)
        - [メーカー (アプリ作成者) 本人を監視する場合](#anchor-about-monitorlog-mobile-play-maker)
      - [キャンバス アプリ 実行時 (TeamsのPower Appsアプリ) ](#anchor-about-powerapps-for-teams)      
   1. [ネットワーク トレース・コンソール ログ](#anchor-about-networkhar)
      - [ネットワーク トレース](#anchor-networktrace)
      - [コンソール ログ](#anchor-consolelog)
      - [Teamsクライアントのネットワーク トレース、診断ログ](#anchor-teamslog)
   1. [セッションID](#anchor-about-sessionid)
      - [編集セッション](#anchor-about-sessionid-web-edit)
      - Windows 端末での実行セッション
        - [Webブラウザ](#anchor-about-sessionid-web-play)
        - [SharePoint カスタム フォーム](#anchor-about-sessionid-web-sharepointcustomform)
        - [Windows Teams アプリ上での実行](#anchor-about-sessionid-web-sharepointcustomform)
        - [サイト埋め込みのキャンバス アプリ](#anchor-about-sessionid-web-sharepointcustomform)
      - モバイル端末(iOS, Android)
        - [モバイル アプリ](#anchor-about-sessionid-mobile-play)
        - [Webブラウザ](#anchor-about-sessionid-teams-mobile)
        - [モバイル版 Teams アプリ上での実行](#anchor-about-sessionid-teams-mobile)
        - [サイト埋め込みのキャンバス アプリ](#anchor-about-sessionid-teams-mobile)
   1. [アプリURL (アプリID、テナントID) ](#anchor-about-app-tenant-ids)
   1. [環境ID](#anchor-about-enviromentid)
   1. [アプリのエクスポートファイル](#anchor-about-canvasapp)
      - [公開済みアプリ](#anchor-about-canvasapp-published)
      - [編集中アプリ](#anchor-about-canvasapp-edit)
      - [アプリを含むソリューションファイル](#anchor-about-canvasapp-solutionapp)
      - [SharePoint カスタムフォーム](#anchor-about-canvasapp-spocustomform)
      - [コンポーネント単体](#anchor-about-canvasapp-componentlibrary)

<a id='anchor-intro'></a>

# 概要
弊社サポートでは、お問合せを頂いた際のトラブルシューティングにおいて、お問い合わせの内容をもとに調査方針を立てております。  
発生している事象の把握のため、発生している事象の切り分けや情報提供をお願いすることがあります。  
Power Apps キャンバスアプリに関するサポートサービスのお問合せの際の情報取得手順について、以下のとおりご案内いたします。

> [!IMPORTANT]
> 以下の情報は**事象再現の事前**に取得開始し、**事象を再現させた後**に採取を行う必要がございます。
> ・事象発生時の動画
> ・Power Apps モニターログ
> ・Webブラウザのネットワーク トレース・コンソール ログ
  
<a id='anchor-how-to-collect'></a>

# 情報取得手順

<a id='anchor-about-situation'></a>

## 1. 事象の発生状況
エラーや意図しない状況がどのような状況下で発生するかお知らせください。  
事象の発生条件を特定することで、問題の特定だけではなく弊社環境での再現調査においても有用な情報が得られます。
以下の情報をお知らせいただくことでより明確に事象を把握することができます。  
1. 事象が発生するタイミング
   - いつから発生しているか・現在も継続して発生しているか
   - どれぐらいの頻度で発生しているか
   - 発生前後で何らかの変更を行ったか
   - 特定の操作で発生するか
1. 事象の発生環境
   - 機種
   - OS およびバージョン
   - Web ブラウザ or Power Apps アプリ
   - ブラウザ種類 (Microsoft Edge、Google Chrome、Firefoxなど)
   - プラグインや拡張機能の有無
1. 特定の利用で発生する事象か
   - 特定の端末か？
   - 事象が発生している端末と事象が発生していない端末の差異
   - 特定のユーザーか？
   - 事象が発生しているユーザーと事象が発生していないユーザーの差
     および、両者のメールアドレスやユーザープリンシパル名
1. キャンバス アプリをご利用いただいている端末のネットワーク環境の差異
   - プロキシ経由かどうか
   - Azure ExpressRoute の利用有無
   - セキュリティ製品の利用有無

<a id='anchor-about-screencapture'></a>

## 2. 事象発生時のエラーメッセージや画面キャプチャ・動画
エラーの内容を具体的に表すメッセージや画面キャプチャなどの情報をお寄せください。  
事象再現時の動画がありますと事象の発生状況をより正確に把握することができます。  

<a id='anchor-errormessage-image'></a>

### 2-1. エラーメッセージや画面キャプチャ
エラーの内容が分かるよう画面キャプチャをご取得ください。  
エラーメッセージ内にタイムスタンプやエラーコードが記載されている場合はそれらの情報を **テキスト形式** でご取得ください。  

<a id='anchor-video'></a>

### 2-2. 動画
以下のいずれかの方法で事象発生時の動画をご取得ください。  

> [!IMPORTANT]
> 事象発生の事前に取得開始し、事象発生後に採取を行う必要がございます。

- Windows ゲーム バーでの画面収録  
  [ゲーム バーを使用して PC にゲーム クリップを記録する](https://support.microsoft.com/ja-jp/windows/%E3%82%B2%E3%83%BC%E3%83%A0-%E3%83%90%E3%83%BC%E3%82%92%E4%BD%BF%E7%94%A8%E3%81%97%E3%81%A6-pc-%E3%81%AB%E3%82%B2%E3%83%BC%E3%83%A0-%E3%82%AF%E3%83%AA%E3%83%83%E3%83%97%E3%82%92%E8%A8%98%E9%8C%B2%E3%81%99%E3%82%8B-2f477001-54d4-1276-9144-b0416a307f3c)
- PowerPoint での画面収録  
  [PowerPoint で画面を記録する](https://support.microsoft.com/ja-jp/office/powerpoint-%E3%81%A7%E7%94%BB%E9%9D%A2%E3%82%92%E8%A8%98%E9%8C%B2%E3%81%99%E3%82%8B-0b4c3f65-534c-4cf1-9c59-402b6e9d79d0)
- Microsoft Teams での画面収録  
  [Microsoft Teamsで会議を記録する](https://support.microsoft.com/ja-jp/office/microsoft-teams-%E3%81%A7%E4%BC%9A%E8%AD%B0%E3%82%92%E8%A8%98%E9%8C%B2%E3%81%99%E3%82%8B-34dfbe7f-b07d-4a27-b4c6-de62f1348c24#:~:text=Microsoft)

<a id='anchor-about-appchecker'></a>

## 3. アプリ チェッカーのエラーメッセージ ※編集中のみ
キャンバス アプリ編集中の場合、Power Apps Studio のアプリ チェッカーにエラーメッセージが記録されます。  
エラーが発生している処理 (関数やコントロール等) と併せてアプリ チェッカーに記録されているエラーメッセージをご提供ください。

1. [Power Apps 作成者ポータル](https://make.powerapps.com) にサインインします
2. 対象のアプリの編集画面を表示します
3. 事象を発生させます
4. アプリ チェッカーに記録されるエラーメッセージを **画面キャプチャ** などで取得します  
    ![](./troubleshooting-general-canvasapp/image03.png)

<a id='anchor-about-versions'></a>

## 4. Power Apps バージョン
バージョン差異による問題かどうかお調べする際に使用します。

<a id='anchor-about-versions-edit'></a>

### 4-1. キャンバス アプリ 編集時
1. [Power Apps 作成者ポータル](https://make.powerapps.com) にサインインします
2. 対象のアプリ編集画面を表示します
3. メニュー「設定」>「サポート」を選択します
4. 作成バージョンを **テキスト形式** で取得します  
    ![](./troubleshooting-general-canvasapp/image04.png)

<a id='anchor-about-versions-play'></a>

### 4-2. キャンバス アプリ 実行時
本手順にてキャンバス アプリのリリース バージョンをご取得いただき、さらに、事象が発生している端末においてライブ バージョンをご取得ください。  
ライブ バージョンはセッション情報から取得します。  
Web ブラウザで事象が発生している場合、[セッションID (Webブラウザ)](#anchor-about-sessionid-web-play) をご参照ください。  
モバイル アプリで事象が発生している場合、[セッションID (モバイルアプリ)](#anchor-about-sessionid-mobile-play) をご参照ください。

1. [Power Apps 作成者ポータル](https://make.powerapps.com) にサインインします
2. 対象のアプリの「…」メニュー>「詳細」を選択します  
    ![](./troubleshooting-general-canvasapp/image05.png)
3. 「バージョン」タブを押下し、Power Apps リリース バージョンを **テキスト形式** で取得します  
    ![](./troubleshooting-general-canvasapp/image06.png)


<a id='anchor-about-monitorlog'></a>

## 5. Power Apps モニターログ
キャンバス アプリ編集中、あるいは実行中に発生するイベントを記録頂き、発生している事象を把握することができます。  
ダウンロードしたファイル (PowerAppsTraceEvents.json) をご提供ください。  

> [!IMPORTANT]
> 事象発生の事前に取得開始し、事象発生後に採取を行う必要がございます。

以下の設定を有効化することで編集時でなくとも数式の情報が記録されます。  
実行時に発生するエラーの場合、可能でしたら以下設定を有効化しアプリ発行頂いたのちモニターログをご取得下さい。  
ご取得後は再度設定を無効化いただきますようお願い致します。  
![](./troubleshooting-general-canvasapp/settings-debug-published-app.png)

<a id='anchor-about-monitorlog-edit'></a>

### 5-1. キャンバス アプリ 編集時
1. [Power Apps 作成者ポータル](https://make.powerapps.com) にアクセスします
2. アプリ一覧画面から対象のアプリの編集画面を表示します  
3. 画面左方にある　「...」メニューを表示し、「高度なツール」を選択します  
    ![](./troubleshooting-general-canvasapp/studio-advanced-tools-menu.png)
4. 「ライブ監視」>「ライブ監視を開く」を選択します
    - 別タブで監視ウィンドウが表示されます  
      ![](./troubleshooting-general-canvasapp/studio-monitor-window.png)
5. アプリ編集画面に戻り、事象を発生させます
6. 監視ウィンドウに移動し、記録されたモニター結果を「ダウンロード」します  
    ![](./troubleshooting-general-canvasapp/monitor-download.png)

<a id='anchor-about-monitorlog-web-play'></a>

### 5-2. キャンバス アプリ 実行時 (Web ブラウザ)
1. [Power Apps 作成者ポータル](https://make.powerapps.com) にアクセスします
2. アプリ一覧画面から対象のアプリの「...」メニューを表示し、「詳細」右横の「>」マークを押下し、「ライブ監視」を選択します  
    ![](./troubleshooting-general-canvasapp/web-live-monitor-menu.png)
3. 別タブで監視ウィンドウが表示されるので「公開したアプリの再生」を行います  
    ![](./troubleshooting-general-canvasapp/web-play-published-app.png)
4. 別タブでアプリが再生されるので事象を発生させます  
5. 手順3で表示した監視ウィンドウに移動し、記録されたモニター結果を「ダウンロード」します   
    ![](./troubleshooting-general-canvasapp/monitor-download.png)

<a id='anchor-about-monitorlog-mobile-play'></a>

### 5-3. キャンバス アプリ 実行時 (Power Appsモバイル アプリ)

1. [Power Apps 作成者ポータル](https://make.powerapps.com) にアクセスします
2. アプリ一覧画面から対象のアプリの「...」メニューを表示し、「詳細」右横の「>」マークを押下し、「ライブ監視」を選択します  
    ![](./troubleshooting-general-canvasapp/mobile-live-monitor-menu.png)
3. 以降の手順は、**監視対象がメーカー (アプリ作成者) 本人であるか否か** によって異なります。該当する手順を実施してください。

    <a id='anchor-about-monitorlog-mobile-play-other'></a>

    **A. メーカー (アプリ作成者) 以外のユーザーを監視する場合**

    1. ユーザー接続からセッションへのユーザー接続メニューを開きます  
        ![](./troubleshooting-general-canvasapp/mobile-user-connection-menu.png)
    2. Power Apps モバイルで使用するユーザーを追加しリンクを入手します  
        ![](./troubleshooting-general-canvasapp/mobile-add-user-get-link.png)

    <a id='anchor-about-monitorlog-mobile-play-maker'></a>

    **B. メーカー (アプリ作成者) 本人を監視する場合**

    「ユーザー接続」の検索画面ではメーカー自身を選択できないため、メーカー本人を監視する場合は「ライブ監視のリンクをコピーする」を利用します。

    1. コマンド バーから「ライブ監視のリンクをコピーする」を選択し、リンクをコピーします  
        ![](./troubleshooting-general-canvasapp/copy-live-monitor-link.png)

4. 得られたリンクをメールやチャットなどでモバイル端末に送ります
5. モバイル端末で URL へアクセスすると、 Power Apps モバイルが起動されますので事象を発生させます  
    下図のとおり、デバッグセッションに接続する旨メッセージが表示されます  
    ![](./troubleshooting-general-canvasapp/mobile-debug-session-message.png)
6. モニターログに Power Apps モバイルの操作が記録されます  
    ![](./troubleshooting-general-canvasapp/mobile-monitor-log-result.png)
7. 記録されたモニター結果を「ダウンロード」します  
    ![](./troubleshooting-general-canvasapp/monitor-download.png)

<a id='anchor-about-powerapps-for-teams'></a>

### 5-4. キャンバス アプリ 実行時 (TeamsのPower Appsアプリ)
1. [Power Platform管理センター](https://admin.powerplatform.microsoft.com/)から、アプリが作成されているDataverse for Teams環境を選択します
2. 遷移後の画面内の「詳細」ペインに記載の環境 IDをメモ帳等に控えます（後で使用します）
    ![](./troubleshooting-general-canvasapp/image31.png)　
3. 同画面内の「リソース」ペイン内のPower Appsを選択します
4. 遷移後の画面から対象のアプリを検索し、アプリの「...」メニューから「詳細」を選択します
5. 「詳細」タブ内に記載のアプリ IDをメモ帳等に控えます（後で使用します）
    ![](./troubleshooting-general-canvasapp/image32.png)　
6. [Power Apps 作成者ポータル](https://make.powerapps.com) にアクセスします
7. アプリ一覧画面から、任意のアプリの「...」メニューを表示し、「詳細」内の「ライブ監視」を選択します<br/>
※モニターログの画面を開くための手順ですので、どのアプリを選択しても問題ありません
8. 「ライブ監視のリンクをコピーする」に表示されるリンクをメモ帳等に控えます（後で使用します）<br/>
なお、7.で開いたモニターログの画面は、閉じないでください
9. 8.で控えたURL内の環境 ID、アプリ IDを置き換えます
URL内の環境 IDはhttps://apps.powerapps.com/play/e/ 以降の文字列（以下赤枠）、アプリ IDは、この環境 ID/a/ 以降の文字列（以下青枠）になります。
    ![](./troubleshooting-general-canvasapp/image33.png)　
10. 9.で作成したURLを開き、事象を再現させます
11. 7.で開いたモニターログに操作が記録されます
    ![](./troubleshooting-general-canvasapp/image34.png)　
12. 記録されたモニター結果を「ダウンロード」します
    ![](./troubleshooting-general-canvasapp/image35.png)　

> [!NOTE]
> 以下ブログ記事でもモニターログの取得方法をご説明しています。  
> [キャンバス アプリのモニターログ取得手順](https://jpdynamicscrm.github.io/blog/canvasapp/Canvas-app-monitor/)

<a id='anchor-about-networkhar'></a>

## 6. ネットワーク トレース・コンソール ログ
キャンバス アプリ編集中、あるいは実行中に Power Apps サービスへ送信する HTTP リクエストや Power Apps サービスから受信する HTTP レスポンスの内容を確認することで通信上の問題を特定します。  

> [!IMPORTANT]
> 事象発生の事前に取得開始し、事象発生後に採取を行う必要がございます。

> [!NOTE]
> 事象の内容により、netsh trace コマンドやサードパーティ製のツール「Fiddler」によるネットワーク キャプチャの取得をお願いする場合があります。  

<a id='anchor-networktrace'></a>

### 6-1. ブラウザネットワーク トレース
ご取得方法は以下公開情報をご参照ください。  
[ブラウザーでネットワーク トレースを収集する (ブラウザーベースのアプリのみ)](https://learn.microsoft.com/ja-jp/azure/azure-web-pubsub/howto-troubleshoot-network-trace#collect-a-network-trace-in-the-browser-browser-based-apps-only)

> [!IMPORTANT]
> ご取得の際は「ログの保持」「キャッシュを無効にする」にチェックを有効にしご取得ください。  
> ![](./troubleshooting-general-canvasapp/image07.png)

<a id='anchor-consolelog'></a>

### 6-2. コンソール ログ
Console タブをクリックし、ログ領域を右クリックし**「名前を付けて保存」**にて保存いたします。  
![](./troubleshooting-general-canvasapp/image07-2.png)

<a id='anchor-teamslog'></a>

### 6-3. Teamsクライアントのネットワーク トレース、診断ログ
Teamsクライアントにおいてのみエラーが発生する場合、Teamsクライアントのネットワーク トレースやTeams 診断ログ　より、発生している事象を調査します。<br/>

1. Teams を起動し、「…」 > 「設定」 > 「プライバシー」 > 「拡張診断データ」 でトグルをオンにします
    ![](./troubleshooting-general-canvasapp/image36.png)　
2. ノートパッドやメモ帳を使用し、{"core/devMenuEnabled": true} の記入後、"configuration.json" のファイル名にて保存します<br/>
※ 拡張子が .json となっていることをご確認ください<br/>
    ![](./troubleshooting-general-canvasapp/image37.png)　
3. 2. で作成した 「configuration.json」 を以下パスのフォルダーに保存します<br/>
パス : %localappdata%\Packages\MSTeams_8wekyb3d8bbwe\LocalCache\Microsoft\MSTeams<br/>
    ![](./troubleshooting-general-canvasapp/image38.png)　
4. Teams をサインアウトし、一度閉じます
5. 再度 Teams を起動し、以下の順で 「開発者ツール」 を起動します<br/>
Windows のタスクバーにある 「隠れているインジケータを表示します」 > 「Teams アイコン」 の右クリック >「Engineering Tools」 > 「Open DevTools (Main Window)」<br/>
    ![](./troubleshooting-general-canvasapp/image39.png)　
6. 「Network」 タブを選択し、「Preserve log」 「Disable cache」 にチェックします
    ![](./troubleshooting-general-canvasapp/image40.png)　
7. Teams で事象が発生するように操作します<br/>
※ 操作をすると以下のようにログが記録されます<br/>
    ![](./troubleshooting-general-canvasapp/image41.png)　
8. 事象の再現が終わりましたら 「Export HAR」 にてファイルをダウンロードします
    ![](./troubleshooting-general-canvasapp/image42.png)　
9. Teams に戻り、「Ctrl+Alt+Shift + 1 (数字) キー」 を同時に押下し、Microsoft Teams 診断ログがダウンロードされることを確認します<br/>
※ ダウンロードが開始されると、以下のようなメッセージが表示されます<br/>
    ![](./troubleshooting-general-canvasapp/image43.png)　
10. 「ダウンロード」 フォルダーに 「PROD-WebLogs ….zip」「MSTeams Support Logs …フォルダー」 が生成されていることを確認します<br/>
    ![](./troubleshooting-general-canvasapp/image44.png)　
11. 8. で取得したHARファイルと、10. で取得した「PROD-WebLogs ….zip」 および 「MSTeams Support Logs … フォルダー」 を圧縮した .zip ファイル　のご提供をお願いします


<a id='anchor-about-sessionid'></a>

## 7. セッション ID
セッション情報から Power Apps サービス側の記録を確認し、発生している事象を調査します。

<a id='anchor-about-sessionid-web-edit'></a>

### 7-1. キャンバス アプリ編集時
  1. [Power Apps 作成者ポータル](https://make.powerapps.com) にサインインします
  2. アプリ一覧画面から対象のアプリのアプリ編集画面を表示します
  3. メニュー「設定」を選択します
  4. ポップアップの左メニューから「サポート」を選択します
  5. 「セッション詳細」を押下し、セッション ID を **テキスト形式** で取得します  
        ![](./troubleshooting-general-canvasapp/image08.png)

<a id='anchor-about-sessionid-web-play'></a>

### 7-2-1. キャンバス アプリ実行時
  1. 対象のアプリを実行します
  2. 画面右上部の歯車アイコンを押下します
  3. 「セッション詳細」を選択し、Power Apps ライブ バージョンを含む、表示されている情報すべてを **テキスト形式** で取得します  
        ![](./troubleshooting-general-canvasapp/image09.png)

<a id='anchor-about-sessionid-web-sharepointcustomform'></a>

### 7-2-2. SharePoint カスタム フォーム、Windows Teams アプリ、Web 版 Teams、埋め込みのキャンバス アプリ  
1. `Alt` キーを押下しながらフォームを右クリックします
2. 表示される「セッション詳細」を押下し、セッション ID を **テキスト形式** で取得します  
    ![](./troubleshooting-general-canvasapp/image14.png)

<a id='anchor-about-sessionid-mobile-play'></a>

### 7-3-1. モバイル アプリ
1. Power Apps モバイル アプリを起動します
2. 画面左上部のユーザーアイコンを押下します  
    ![](./troubleshooting-general-canvasapp/image10.png)
3. 「バージョン情報」を **テキスト形式** でお手元に控えます  
    ![](./troubleshooting-general-canvasapp/image11.png)
4. 「セッション詳細」を押下します  
    ![](./troubleshooting-general-canvasapp/image12.png)
5. クリップボードにコピーされた セッション ID を **テキスト形式** で取得します  
    ![](./troubleshooting-general-canvasapp/image13.png)

<a id='anchor-about-sessionid-teams-mobile'></a>

### 7-3-2. モバイル(iOS, Android)端末の Web ブラウザ、Teams アプリ、Web 版 Teams、埋め込みのキャンバス アプリ  
1. アプリ画面を二本指でロングタップ(長押し)します
2. 表示される「セッション詳細」を押下し、セッション ID を **テキスト形式** で取得します  
    ![](./troubleshooting-general-canvasapp/image14-2.png)
    
<a id='anchor-about-app-tenant-ids'></a>

## 8. アプリ URL (アプリ ID、テナント ID)
アプリ ID、テナント ID の情報から Power Apps サービス側の記録を確認し、発生している事象を調査します。

1. [Power Apps 作成者ポータル](https://make.powerapps.com) にアクセスします
2. アプリ一覧画面から対象のアプリの「...」メニューを押下し、「詳細」を選択します
3. Web リンク、アプリ ID を **テキスト形式** で取得します  
    ![](./troubleshooting-general-canvasapp/image15.png)


<a id='anchor-about-enviromentid'></a>

## 9. 環境 ID
環境 ID の情報から Power Apps サービス側の記録を確認し、発生している事象を調査します。

1. [Power Apps 作成者ポータル](https://make.powerapps.com) にアクセスします
2. 事象が発生している環境に切り替えます (❶)
3. 画面右上部の歯車アイコンを押下します (❷)
4. 「セッション詳細」を選択します (❸)
5. ポップアップで表示された、環境 ID を含むセッションの詳細情報すべてを **テキスト形式** で取得します (❹)  
    ※環境 ID は赤枠で囲った部分です。本セッション情報を用いて事象が発生している環境の情報を確認します  
    ![](./troubleshooting-general-canvasapp/image16.png)


<a id='anchor-about-canvasapp'></a>

## 10. アプリ
事象が発生しているアプリを調査し、問題の箇所を特定します。  
アプリが接続するデータソースにより SharePoint リストのテンプレートや Dataverse テーブルのメタ情報をご提供いただく場合があります。

「エクスポート」機能によりエクスポートされるアプリのファイルは公開済みのバージョンです。  
アプリを編集中の場合は msapp ファイルとしてローカルに保存したアプリのファイルをご取得ください。

<a id='anchor-about-canvasapp-published'></a>

### 10-1. 公開済みアプリ
1. [Power Apps 作成者ポータル](https://make.powerapps.com) にサインインします
2. アプリ一覧画面から対象のアプリの「...」メニューを押下し、「エクスポート パッケージ」を選択します  
    ![](./troubleshooting-general-canvasapp/image17.png)
3. 任意の名前を付けてエクスポートします
4. ローカルに zip ファイルがダウンロードされます

<a id='anchor-about-canvasapp-edit'></a>

### 10-2. 編集中のアプリ
1. [Power Apps 作成者ポータル](https://make.powerapps.com) にサインインします
2. アプリ一覧画面から対象のアプリを編集します
3. メニュー「∨」アイコン > 「コピーのダウンロード」を選択します  
    ![](./troubleshooting-general-canvasapp/image18.png)
4. ローカルに msapp ファイルをダウンロードします  
    ![](./troubleshooting-general-canvasapp/image19.png)

<a id='anchor-about-canvasapp-solutionapp'></a>

### 10-3. アプリを含むソリューションファイル
1. [Power Apps 作成者ポータル](https://make.powerapps.com) にサインインします
2. ソリューション一覧画面を表示します
3. 「新しいソリューション」を押下します  
    ![](./troubleshooting-general-canvasapp/image20.png)
4. 手順 3 で作成したソリューションに対象のアプリを追加します  
    ![](./troubleshooting-general-canvasapp/image21.png)
5. 必須オブジェクトを追加し、アプリが使用するテーブルなどをソリューションに自動追加します  
    ![](./troubleshooting-general-canvasapp/image30.png)
5. カスタマイズを公開します  
    ![](./troubleshooting-general-canvasapp/image22.png)
6. ソリューションをエクスポートします
    ![](./troubleshooting-general-canvasapp/image23.png)
7. ローカルに zip ファイルがダウンロードされます

<a id='anchor-about-canvasapp-spocustomform'></a>

### 10-4. SharePoint カスタム フォーム
1. カスタム フォームを設定している SharePoint リストを表示します
2. 画面右上部の歯車アイコンを選択し、「リストの設定」を選択します  
    ![](./troubleshooting-general-canvasapp/image24.png)
3. 「フォームの設定」リンクを選択します  
    ![](./troubleshooting-general-canvasapp/image25.png)
4. 「バージョンと使用方法を参照」リンクを選択します  
    ![](./troubleshooting-general-canvasapp/image26.png)
5. Power Apps のアプリ詳細画面に遷移しますので「エクスポート パッケージ」を選択します  
    ![](./troubleshooting-general-canvasapp/image27.png)
6. 任意の名前を付けてエクスポートします
7. ローカルに zip ファイルがダウンロードされます

<a id='anchor-about-canvasapp-componentlibrary'></a>

### 10-5. コンポーネント単体
※キャンバス アプリ内でコンポーネントを使用している場合、[公開済みアプリのエクスポート ファイル](#anchor-about-canvasapp-published) (あるいは、[編集中アプリのエクスポート ファイル](#anchor-about-canvasapp-edit)) でご紹介している方法でエクスポートすると、コンポーネントが含まれた状態でエクスポートできます。

1. [Power Apps 作成者ポータル](https://make.powerapps.com) にサインインします
2. ソリューション一覧画面を表示します
3. 「新しいソリューション」を押下します  
    ![](./troubleshooting-general-canvasapp/image20.png)
4. 手順 3 で作成したソリューションに対象のコンポーネントを追加します  
    ![](./troubleshooting-general-canvasapp/image28.png)
5. カスタマイズを公開します  
    ![](./troubleshooting-general-canvasapp/image29.png)
6. ソリューションをエクスポートします  
    ![](./troubleshooting-general-canvasapp/image23.png)
7. ローカルに zip ファイルがダウンロードされます

---

## 補足
本手順は執筆時点でのユーザー インターフェイスを基に紹介しています。バージョンアップによって若干の UI の遷移など異なる場合があります。その場合は画面の指示に従って進めてください。  

---
