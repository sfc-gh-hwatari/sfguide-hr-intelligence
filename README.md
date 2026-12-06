# HR Intelligence：人事評価・離職予測・配置の例

**評価から配置まで、人事のデータをひとつのアプリで。**

上長の評価入力から、人事の横断確認、評価調整会議、離職予測、異動シナリオと玉突き人事の承認・確定までを、1 つの人事アプリにまとめた例です。業務データは Snowflake Postgres、予測と AI は Snowflake ML と Cortex AI が受け持ち、アプリは Snowflake App Runtime で動きます。

- **パックの説明ページ**: https://sfc-gh-hwatari.github.io/sfguide-hr-intelligence/
- **ブラウザで試す（アカウント不要）**: https://sfc-gh-hwatari.github.io/sfguide-hr-intelligence/try/
- **元のデモ（Live 版の正式なコードと手順）**: [Snowflake-Labs/sf-samples-jp の demo/hr-talent-management](https://github.com/Snowflake-Labs/sf-samples-jp/tree/main/demo/hr-talent-management)

![ダッシュボード](docs/images/dashboard.jpg)

> **合成データ・説明用のロジックです。** 社員・部署・評価・数値はすべてスクリプトで作った架空のものです。実在の企業・人物とは関係ありません。Snowflake の公式製品ではなく、Snowflake サポートの対象外です。
>
> **サンプル版の AI の出力はサンプルです。** Cortex AI・Cortex Search・Cortex Agent の部分は、事前に決めたルールで作った応答で、画面に「【サンプル】」と表示します。ログインはパスワードのないデモ用の簡易認証です（Live 版も同じ）。実データでは使わないでください。

## クレジット

画面・API・SQL・データ生成・ML パイプラインの設計は、Ryu Yoshida（Snowflake）のデモ [Snowflake-Labs/sf-samples-jp の demo/hr-talent-management](https://github.com/Snowflake-Labs/sf-samples-jp/tree/main/demo/hr-talent-management)（commit `f6cc091`、Apache 2.0）によるものです。この公開版では次の点を変えています（作成: Hiroki Watari）。

- ブラウザだけで動くサンプル版（`hr-app-v2/src/sample/`、`sample-data/`）と、その静的ビルド（`docs/try/`）を加えました
- 元のデモの不具合を 3 点直しました
  - **異動ダッシュボード**: `hr.career_history` にない列（`event_type`・`from_dept_id` など）を読んでいて、画面がエラーになっていました。配属の履歴（開始日・異動区分・前の配属）から同じ形を組み立てるようにしました（`api/workforce-overview/route.ts`）
  - **部門マネージャー・閲覧者**: 本部の選択肢に権限外の本部が並び、既定でそれが選ばれてダッシュボードなどが 403 になっていました。権限内の本部だけを返すようにしました（`api/departments/route.ts`）
  - **社員の新規登録**: 経歴への書き込みに上と同じ存在しない列を使っていて、登録がエラーになっていました。`sql/setup_postgres.sql` の列で書き込むようにしました（`api/employees/route.ts`）
- サンプル版のためだけの変更（Live 版の動きは変わりません）: サイドバーのデータ経路の切り替えをサンプル版の案内に置き換え（`components/app-shell.tsx`）、ログイン画面の表記、評価期間の選択肢の起点（`sample/config.ts` の `periodBase`）、異動ダッシュボードの CSV 出力の呼び方（`window.open(..., "_self")`）
- 元のデモの `docs/` は、GitHub Pages と分けるため `guide/` に移しました。元の README は [LIVE_SETUP.md](LIVE_SETUP.md) にあります（リンク先は `guide/` に合わせました）

## 画面（23 画面 / 4 ロール）

| グループ | 画面 | Live 版で使う Snowflake の機能 |
| --- | --- | --- |
| 全体 | ダッシュボード / 社員一覧・詳細・スキル・1on1 | Snowflake Postgres、ML の予測（pg_lake 経由） |
| 評価 | マイチーム評価（課長）/ 評価管理・一括入力 / 評価横断レビュー / 評価調整会議 / 評価基準マスタ | Cortex `AI_COMPLETE` による 5 軸採点、等級別の期待水準 |
| 定着 | 離職予測 | Feature Store・Model Registry（XGBoost）、SHAP、`AI_COMPLETE` による根拠文と施策 |
| 異動 | 異動ダッシュボード / 異動シナリオ作成 / 玉突き人事 / 異動案レビュー / 確定済み異動 | 配置適合モデル、`AI_COMPLETE` による比較分析、承認と確定のトランザクション |
| 対話 | AI エージェント | Cortex Agent（Cortex Analyst ＋ Semantic View、Cortex Search） |
| ガバナンス | ガバナンス監査 | マスキングポリシー、行アクセスポリシー、`ACCESS_HISTORY` |

ロールは人事管理者（`admin`）、部門マネージャー（`manager`）、一般閲覧者（`viewer`）、評価者（課長、`linemgr`）の 4 つです。

## サンプル版を手元で動かす

Node.js 22 以降が必要です。Snowflake アカウントは使いません。

```bash
git clone https://github.com/sfc-gh-hwatari/sfguide-hr-intelligence
cd sfguide-hr-intelligence/hr-app-v2
npm ci
npm run dev:sample   # http://localhost:3000/sfguide-hr-intelligence/try/
```

GitHub Pages 用の静的ビルドを作り直す場合は `npm run build:try` を実行します。結果は `docs/try/` と `docs/404.html` に出力されます。公開前に GitHub Pages と同じ配信（404 の扱いを含む）で確かめるには、`node tools/serve-pages.mjs docs sfguide-hr-intelligence 4390` を実行して http://localhost:4390/sfguide-hr-intelligence/try/ を開きます。

## サンプル版のしくみ

- **API のコードはそのまま**: 画面は `fetch("/api/...")` でデータを取ります。サンプル版では `src/sample/install.ts` が同じオリジンの `/api/*` への要求をブラウザ内で受け取り、`src/sample/api.ts` が `src/middleware.ts` と元の API ハンドラー（`src/app/api/**/route.ts`、74 本）をそのまま呼びます。
- **DB はブラウザ内の Postgres**: 元の API が使う `@/lib/postgres` を、PGlite（WebAssembly 版の Postgres）に差し替えています。元の SQL がそのまま動きます。入力した内容はタブの中だけにあり、再読み込みで初期状態に戻ります。
- **差し替えるのはサーバー側の部品だけ**: `next.config.ts` のサンプル版の設定で、`@/lib/postgres`・`@/lib/sf-client`・`@/lib/session`・`@/lib/data-path`・`next/server`・`next/headers`・`next/navigation`・`next/link` を `src/sample/shims/` に差し替えます（`src/` の元のコードからの import だけ）。画面遷移は `src/sample/router.tsx` が受け持ち、静的ビルドは 1 ページです。画面の URL を直接開いたり再読み込みしたりしたときは、GitHub Pages が返す `docs/404.html`（同じアプリ）がその画面を開きます。
- **Snowflake 側はサンプル応答**: `SNOWFLAKE.CORTEX.COMPLETE` は `src/sample/ai.ts` が、プロンプトに入ったデータ（氏名・スキル・評価・SHAP の要因）から決まったルールで答えます。Cortex Search はキーワード検索（`src/sample/search.ts`）、Cortex Agent は画面のクイック質問 5 問に SQL で答えます（`src/sample/agent.ts`）。アクセス履歴は、このタブで API が読んだテーブルを表示します。
- **データは元のスクリプトで作る**: `sample-data/build.mjs` が、元の `sql/setup_postgres.sql` と `scripts/` の生成スクリプト（`generate_data.py`・`generate_ml_inputs.py`・`setup_line_manager_demo.py`・`setup_score_standards.js`）を、手を加えずに PGlite に対して実行します。乱数のシードが固定なので、元のデモと同じ社員（課長の内田洋平は ID 8869 など）になります。
- **ML は手元で再現**: `sample-data/build_ml_results.py` が、`build_feature_tables.py` と `ml_pipeline_v3.py` の特徴量 SQL を Postgres に移し、同じラベル式・モデル・探索範囲で学習・推論し、SHAP と類似事例を求めて `hr_lake.*` に入れます（離職予測の交差検証 AUC 0.95）。Feature Store・Model Registry は使わず、Cortex が書く根拠文は定型文です。画面から読まない ML の入力テーブル 3 つ（`peer_feedback`・`oneonone_analysis`・`employee_profiles`）は、配布する DB では空にしています。

サンプルの DB を作り直す場合:

```bash
cd sample-data
npm ci
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
PYTHON=.venv/bin/python node build.mjs   # 約 5 分。hr-app-v2/public/sample/hr-sample.tgz を作る
node facts.mjs                           # 説明ページに載せている件数を確認
```

## Live 版（Snowflake 上で動かす）

Live 版の正式なコードと手順は、[元のデモ](https://github.com/Snowflake-Labs/sf-samples-jp/tree/main/demo/hr-talent-management)を参照してください。このリポジトリの `sql/`・`scripts/`・`semantic_models/`・`hr-app-v2/` は元のデモの写しで、手順は [LIVE_SETUP.md](LIVE_SETUP.md) にあります。上の 3 点の修正を加えた Live 版は、Snowflake アカウント上では動作確認していません。

- Enterprise 以上・トライアル以外のアカウント、Snowflake Postgres、ACCOUNTADMIN が必要です
- Snowflake App Runtime のアプリと Postgres インスタンスは、動かしている間ずっと課金されます。使い終わったら `teardown.sql` で撤去してください

## ディレクトリ構成

```
sfguide-hr-intelligence/
├── README.md         # このファイル
├── LIVE_SETUP.md     # 元のデモの README（Live 版のセットアップ）
├── docs/             # GitHub Pages（パックの説明ページ、スクリーンショット、try/ = サンプル版の静的ビルド）
├── guide/            # 元のデモの操作マニュアル・業務フロー・DB 設計
├── sample-data/      # サンプル版の DB を作る（元のスクリプトの実行と ML の再現）
├── tools/            # 動作確認とスクリーンショット撮影（Playwright）
├── hr-app-v2/        # Next.js アプリ（Live 版とサンプル版で共通）
│   ├── src/app/api/  #   元の API ハンドラー
│   └── src/sample/   #   サンプル版: ブラウザ内の DB、API の受け口、Snowflake 側のサンプル応答
├── sql/ scripts/ semantic_models/   # 元のデモ（Live 版のセットアップ）
└── teardown.sql
```

## ライセンス

[Apache License 2.0](LICENSE)。元のデモの [LEGAL.md](LEGAL.md) もあわせて確認してください。
