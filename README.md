# ShimaneAI

島根県邑南町を拠点とするShimaneAIのホームページです。

## 構成

- `dist/index.html`：関連企業へのリンク、理念、拠点情報、無料相談
- `dist/services.html`（`/services`）：業務内容と業種別の活用例
- `dist/dx.html`（`/dx`）：島根県の中小企業向けDX支援、相談の準備と進め方
- `dist/members.html`（`/members`）：代表・共同研究者・教育部門の協力者・研修講師の紹介と開発実績
- `dist/projects.html`（`/projects`）：プロジェクト、ハッカソン、文化・学び・地域連携
- `dist/blog.html`（`/blog`）：ブログの記事一覧
- `dist/blog/<slug>.html`（`/blog/<slug>`）：各記事のページ。第1回は `/blog/ai-adoption-shimane`
- `dist/blog/posts.json`：記事の一覧データ（トップのブログ欄と `/blog` の記事カードの元データ）
- `dist/blog.css`：ブログ欄・記事ページの見た目
- `scripts/build-blog.mjs`：記事カードの生成・検証（追加パッケージ不要）
- `dist/pages.css`：関連企業のリンク、下層ページの見出しとナビゲーション
- `dist/styles.css`：レスポンシブレイアウトとスクロール演出
- `dist/script.js`：ナビゲーション、表示アニメーション、視差効果、相談先の接続
- `dist/contact-config.js`：公開する無料相談の受付先
- `dist/assets/`：写真とアイコン
- `vercel.json`：Vercel用の静的サイト設定

サイトの公開にビルド処理は不要です（記事カードの更新だけ、下記のスクリプトを手元で実行します）。Vercelの出力ディレクトリは `dist` です。

## 無料相談の受付先

現在の受付先は、公開指定を受けた `takemasa@shimaneai.com` です。相談区分・相談内容を記入できるメール作成画面を開きます。サイト上で個人情報を保存したり、送信成功を表示したりする処理はありません。Googleフォームは今回は使用しません。

公開するメールアドレスが決まった場合は `dist/contact-config.js` の `email` に設定してください。メール作成画面へ進むボタンに切り替わります。

既存の相談フォームを使う場合は同ファイルの `formUrl` にHTTPSのURLを設定してください。両方を設定した場合はフォームが優先されます。アカウント用の非公開メールアドレスやAPIキーは設定しないでください。

## GitHubとVercel

GitHubリポジトリを作成してこのソースを保存し、Vercelのプロジェクト設定でそのリポジトリを接続します。Production Branchを `main` にすると、mainへの更新を公開に反映できます。

GitHub `takemasa0914/shimaneaiHP` の `main` が、Vercelの既存プロジェクト `shimane-ai` に接続されています。

## 共創ビジョン

「次の1000年の物語を、島根から。」を中心に、企業の生産性向上から地域への還元、eスポーツ・AIハッカソンを通じた学び、企業・行政・個人の共創への入口を掲載しています。追加レイアウトは `dist/vision.css` にまとめています。連携プログラムとパートナープランは構想として表記し、導入実績と区別しています。

## 演出とアクセシビリティ

スクロールに合わせた段階的な表示、写真の視差効果、見出しの登場演出、ページ内の読了位置を実装しています。OSの「動きを減らす」設定に従って演出を停止します。JavaScriptが無効でも本文を読めます。

## コンテンツの扱い

HiroshimAIの実績はShimaneAI自身の実績と区別し、公式サイトの出典を添えています。ハッカソンは2026年12月の開催予定として掲載しています。

写真は島根県吉賀町・大井谷の棚田（full moon69 / Wikimedia Commons、CC BY 3.0）。ページ末尾に写真の出典、ライセンス、表示上の変更を記載しています。

## ブログの記事を追加する

1. 既存の記事（例：`dist/blog/ai-adoption-shimane.html`）を複製して `dist/blog/<slug>.html` を作り、本文を書き換えます。
2. 記事の画像を `dist/assets/blog/` に置きます。
3. `dist/blog/posts.json` に記事を1件追加します（`slug`・`title`・`date`（YYYY-MM-DD）・`category`・`excerpt`・`image`・`imageWidth`・`imageHeight`・`imageAlt`）。
4. `node scripts/build-blog.mjs` を実行すると、トップのブログ欄（新しい順に最大3件）と `/blog`（全件）の記事カード、記事の正規URL・共有用メタ情報・構造化データ、`dist/sitemap.xml` が更新されます。
5. `node scripts/build-blog.mjs --check` で、記事ページ・画像の有無とカード・メタ情報・サイトマップの更新漏れを確認できます。

記事には、実在しない事例や裏付けのない数値・成果を載せないでください。説明用の例は「説明用の架空例」と明記します。

## 検索への掲載

公開前にリポジトリのルートで `node scripts/build-blog.mjs --check` と `node scripts/check-seo.mjs` を実行します（Node.js 20.1以降）。後者は dist の静的HTMLとサイトマップを照合し、正規URL、見出し、内部リンク、参照ファイル、画像のalt属性、JSON-LDの構文、GA4と所有権確認タグを検査します。ページの参照先は `/services#training` のようなルート相対URLで記述し、属性値は二重引用符で囲みます。Googleによる登録状況は Search Console の URL 検査で別途確認します。

- 本文や重要なリンクを変更したときだけ、固定ページは `scripts/build-blog.mjs` の `changes`、記事は `posts.json` の任意項目 `modified` に更新日を YYYY-MM-DD で記録し、`node scripts/build-blog.mjs` を実行します。実際の更新日が不明な場合は日付を省略します。

- 公開URLは https://shimaneai.com/ に統一します。記事を複製する際は `blog:meta:start` と `blog:meta:end` を残し、title と description も本文に合わせます。
- 固定ページを追加したら、正規URLと `scripts/build-blog.mjs` の pages にも追加します。
- トップの google-site-verification は Search Console の確認用です。ページ改修時にも残してください。

## GA4 と集客指標

- 公開ページでは <head> に `<script src="/site-metrics.js" defer></script>` を一度だけ配置します。shimaneai.com と www.shimaneai.com が計測対象です。GTM や別のタグを重複して置かないでください。
- GA4のウェブストリームでは履歴イベントによるページビュー、離脱クリック、サイト内検索、フォーム操作の自動計測をオフにします。トップと /future の場面変更はページビューに含めません。
- `consultation_click` は無料相談欄への移動、`contact_email_click` は相談用のメールリンク、`line_click` は公式LINEへのリンク、`line_qr_view` は公式LINEのQR表示です。送信・友だち追加の完了は集計できません。外部イベントの主催者LINEは除外します。
- 配布先ごとの例は `https://shimaneai.com/?utm_source=line&utm_medium=social&utm_campaign=official_menu`、`https://shimaneai.com/?utm_source=instagram&utm_medium=social&utm_campaign=profile` です。既存ページ間のリンクにはUTMを付けません。識別子には氏名、メール、会員番号、自由記述を含めないでください。
- 検索は Search Console のクエリ × ページで確認し、流入後は GA4 のセッションの参照元 / メディア × ランディングページ × キーイベントで比較します。クエリと個別の申し込みを紐づけるものではありません。
