# Design System

HTML/CSS・WPF・.NET MAUI の各プラットフォームで共通利用できるデザインシステムです。
W3C DTCG (Design Tokens Community Group) 2025.10 形式で定義したデザイントークンを単一のソースとし、
Style Dictionary v5 + 自作カスタムフォーマットで各プラットフォーム向けの成果物
(CSS カスタムプロパティ、WPF ResourceDictionary、.NET MAUI リソース)へ変換します。

デジタル庁デザインシステムをもとにしたローカルデザインシステムです
([`docs/local-design-system.md`](docs/local-design-system.md))。デザイン言語はデジタル庁デザインシステムに準拠します(primitive 5色相 × 13階調、WCAG 2.2 AAを設計目標、
黄色フォーカスリング)。ライト/ダーク両テーマに対応します。

利用するプロジェクトは、このリポジトリを git サブモジュールとして参照し、CSS などをそこから直接読み込みます
(npm パッケージ・NuGet パッケージとしての配布はしません)。生成物(トークンのビルド成果物)もリポジトリにコミットする方針です。
**利用側はこのデザインシステムに従います。** 守ることは「[利用側が守ること](#利用側が守ること)」に書きました。

## 特徴

- **単一ソース**: `tokens/` 配下の DTCG 形式 JSON がすべてのプラットフォームの一次情報源。
- **3プラットフォーム対応**: Web(素の HTML + CSS)、WPF(Style + ControlTemplate +
  ThemeManager)、.NET MAUI(Style + VisualStateManager + カスタムコントロール)。
- **共通の視覚仕様**: 3プラットフォームとも `docs/component-spec.md` の視覚仕様に基づき、
  Button(solid-fill / outline / text)・Text Input・Checkbox に同じトークン値を使います。
  MAUIのフォーカス枠やラベルの太さなど、環境による差は同仕様書に記載しています。
  Typography・Link・Table・Form・Notification・Breadcrumb・Pagination・Accordion・
  Dialog・Tabs・Badge・Card・Progress は現時点では Web(HTML/CSS)のみの提供です
  (`web/css/`、詳細は `docs/usage-web.md`)。
- **アクセシビリティ**: JIS X 8341-3:2016 AAを基礎に、WCAG 2.2 AAを設計目標とします。ページ全体の適合評価は未実施です。主要な前景/背景の組み合わせについて、コントラスト比 4.5:1 以上を
  自動テスト(`build/tests/contrast.test.mjs`)で検証しています。
- **ライト/ダーク両対応**: 色トークンはテーマごとに解決値が定義されており、Web は
  `data-theme` 属性(または `prefers-color-scheme`)、WPF は `ThemeManager`、MAUI は
  `AppThemeBinding` / `UserAppTheme` でテーマを切り替えます。

## ディレクトリ構成

```
tokens/         デザイントークンのソース(DTCG形式 JSON)
  primitive/    プリミティブトークン(色相・寸法・タイポグラフィ・エレベーション)
  semantic/     セマンティックトークン(primitiveを参照する意味付きトークン。色はlight/dark別ファイル)
scripts/        トークン取り込み・検証用スクリプト(デジタル庁トークンの取り込み、疎通確認)
build/          Style Dictionary のビルド設定・カスタムフォーマット・出力スクリプト・テスト
web/            Web(HTML/CSS)向け生成物とコンポーネントCSS、プレビューページ、デモサイト(web/demo/)
wpf/            WPF 向けライブラリ(トークンXAML・Style・ThemeManager)とギャラリーアプリ
maui/           .NET MAUI 向けライブラリ(トークンXAML・Style・カスタムコントロール)とギャラリーアプリ
docs/           ドキュメント(本READMEから各ファイルにリンク)
```

## 他のプロジェクトから使う(git サブモジュール)

利用するプロジェクトは、このリポジトリを git サブモジュールとして参照し、ファイルをそのまま読み込みます。
生成物(`web/tokens/`・WPF/MAUI のトークン XAML・見本ページ)はコミット済みなので、利用側でビルドは不要です。

```bash
git submodule add <このリポジトリのURL> vendor/design-system   # 追加(コミットが固定される)
git submodule update --remote vendor/design-system             # 更新するとき。CHANGELOG.md を確認してからコミットする
```

| 区分 | パス | 扱い |
| --- | --- | --- |
| 利用側が読み込むもの | `web/tokens/*.css`・`web/css/ds-*.css`・`web/js/ds-*.js` | 互換を保って更新する。変わる点は [`CHANGELOG.md`](CHANGELOG.md) に書く |
| 利用側が読み込むもの(.NET) | `wpf/src/DesignSystem.Wpf/`・`maui/src/DesignSystem.Maui/` | 同上 |
| 見本・資料(参照しない) | `web/templates/`・`web/console/`・`web/_src/`・`web/demo/`・`web/preview/`・`docs/` | 予告なく変わる。HTML の書き方の手本として読む |
| このリポジトリの作業用 | `tokens/`・`build/`・`scripts/` | 利用側では使わない |

Web の読み込み順は `tokens.css` → `tokens.dark.css` → `ds-base.css`(必須。部品共通の変数・スキップリンク・
三本線のボタン・読み上げ専用の文字を含む)→ 使う部品の `ds-*.css` → `ds-site.css` または `ds-console.css` です。
ライト/ダークの切り替えボタンを置く場合は `web/js/ds-theme.js` を読み込みます。詳しくは [`docs/usage-web.md`](docs/usage-web.md)。
これまでの `ds:sync`(ファイルを製品へ複製するスクリプト)は、サブモジュールへ移ると不要になります。

## 利用側が守ること

このデザインシステムを使う製品(人が書くときも、AI に書かせるときも)は、次のことを守ります。
製品ごとに見た目を変えたり、ページごとに違う作りにしたりしないためです。迷ったら、このリポジトリの見本に合わせます。

1. **CSS はサブモジュールから直接読み込む。** `vendor/design-system/web/tokens/*.css`・`web/css/ds-*.css`・`web/js/ds-*.js` を
   `<link>` や `@import` でそのまま参照します(Vite などがビルドで1つにまとめるのは構いません)。
   製品のリポジトリへ写してコミットしない、中身を書き換えない、似た CSS を自分で書き直さない。
   配信の都合でどうしても写す場合は、ビルドのたびにサブモジュールから加工せずに写し、写したものはコミットしません。
2. **ページの骨組みは3つから1つを選び、製品の中でそろえる。** A. Webサイト(`web/templates/index.html`)・
   B. 管理コンソール(`web/console/index.html`)・C. 簡易ヘッダー(`web/index.html`)だけです。
   ほかの形のメニュー(横一列・下のタブバー・畳む帯など)は作りません([docs/usage-web.md](docs/usage-web.md)「ページの骨組みは3つだけ」)。
3. **HTML は見本の書き方に合わせる。** クラス名・要素の並び・属性は `web/templates/`・`web/console/`・`web/demo/` の見本と同じにします。
   見本にない部品が要るときは、製品の中で作らず、先にこのリポジトリへ追加してから使います。
4. **ページの色を付ける。** `<body class="ds-site" data-accent="1">`・`<body class="ds-console" data-accent="6">` のように、
   ページの区分ごとに 1〜10 の番号を決めて付けます。付けないと、本文の上の色の帯と左メニューの現在地の色が出ません。
   同じ区分のページには同じ番号を使います([docs/tokens.md](docs/tokens.md))。
5. **製品固有の CSS は配置だけにする。** 色・文字の大きさ・余白・角丸・影はトークン(`var(--ds-…)`)を使い、
   色コードや px の値を直に書きません。`ds-*` のクラスの見た目を上書きしません。
6. **アクセシビリティの下限を守る。** 文字のコントラスト 4.5:1 以上、文字以外 3:1 以上、押せる大きさ 44px 以上、
   本文 16px 以上、色だけで区別しない。
7. **更新したら確かめる。** サブモジュールを進めたら [`CHANGELOG.md`](CHANGELOG.md) の「利用側で必要な対応」をすべて行い、
   組み立て直して画面を確かめます。骨組みの混在と廃止した部品は
   `node vendor/design-system/scripts/check-layout.mjs <画面のフォルダ>` で見つかります(何も出なければ合格)。

## クイックスタート

```bash
npm install
npm run build   # tokens/ から web/wpf/maui 向け成果物を生成する
npm test        # 生成 + スナップショットテスト + WCAG AAコントラストテストを実行する
npm run check   # 再生成後、追跡済み生成物の作業ツリーとGitのステージとの差分を確認する
npm run pages   # web/_src の共通部品から見本ページ(web/templates・web/console)を書き出す
```

`check` は未追跡ファイルやステージ済みの変更を検出しません。コミット対象全体は
`git status` でも確認してください。比較対象とトークン変更手順は [`docs/tokens.md`](docs/tokens.md) に記載しています。

## Webサイトと管理コンソールの見本

まず [`web/index.html`](web/index.html) を開くと、用途別の見本を選べます。

- **`web/templates/`（通常Webサイト）**: 横ヘッダーとモバイルメニューを備えた、
  研究所の紹介・お知らせ・成果一覧・問い合わせなど9ページの見本です。
  読みやすい本文幅と余白、ページ間で一貫したナビゲーションを採用します。
- **`web/console/`（管理コンソール）**: 左ナビとサービス一覧の見本です。
  検索・状態絞り込み・詳細確認・サンプル追加をブラウザ内で試せます。
  表示内容は架空で、実環境への接続は行いません。追加したサンプルは再読み込みで消え、
  ライト/ダークの表示設定のみブラウザに保存します（保存できない環境でも操作可能）。
- **`web/console/parts.html`（コンソールの追加部品）**: 複数の管理コンソールで同じ形になっていた部品をまとめた
  `ds-console-parts.css` の見本です（ログイン・アカウント・検索・指標カード・入口タイル・項目一覧など）。
- **`web/console/mobile.html`（スマホ向け部品）**: 狭い画面向けの構成をまとめた
  `ds-mobile.css` の見本です（分類のチップ・表のカード表示・絞り込みの開閉・画面下の操作の列）。
- **`web/demo/`（コンポーネントカタログ）**: Button/Form/Notificationなどの部品と状態を確認できます。
- **`web/preview/`（トークン一覧）**: 基本トークンの見た目を確認できます。

色・書体・ボタン等は共通化し、画面の構成と密度を用途ごとに使い分けます。
採用基準と確認項目は [`docs/web-patterns.md`](docs/web-patterns.md) を参照してください。
ページの骨組み(メニューの形)は、Webサイト(`web/templates/index.html`)・管理コンソール(`web/console/index.html`)・
簡易ヘッダー(`web/index.html`)の3つだけです。1つの製品の画面は同じ骨組みにそろえます([docs/usage-web.md](docs/usage-web.md))。
製品で確かめるには `node <サブモジュールの場所>/scripts/check-layout.mjs <フォルダ>` を実行します。

HTMLはローカルファイルからも閲覧でき、外部フォント・CDN・画像APIには依存しません。
参照資料への外部リンクを開く際はネットワーク接続が必要です。

```powershell
Start-Process web/index.html
```

ローカルサーバーを使う場合は、リポジトリ直下で `npm run preview` を実行し、
表示されたURLを開きます。終了は Ctrl+C です。

WPF はビルド成功を確認済みです。

```bash
dotnet build wpf/DesignSystem.Wpf.sln
```

.NET MAUI は本開発環境にワークロードが未導入のため `dotnet build` によるビルド確認は未実施です。
利用前に以下を実行してください(詳細は `docs/usage-maui.md` の冒頭を参照)。

```bash
dotnet workload install maui
dotnet build maui/DesignSystem.Maui.sln
```

## ドキュメント

- [`docs/local-design-system.md`](docs/local-design-system.md) — デジタル庁デザインシステムをもとにしたローカルデザインシステムとしての位置づけ、
  上書きしても守る要件、利用側から統合した部品
- [`docs/web-patterns.md`](docs/web-patterns.md) — 通常Webサイトと管理コンソールの設計規約

- [`docs/tokens.md`](docs/tokens.md) — トークンの命名規約、semantic トークン一覧(ライト/ダーク解決値付き)、
  トークンの追加・変更手順、追加の色相を取り込む方法
- [`docs/usage-web.md`](docs/usage-web.md) — Web(HTML/CSS)へのコピペ手順、マークアップ例、
  ダークテーマ切替、プレビューページ・デモサイトの開き方
- [`docs/accessibility.md`](docs/accessibility.md) — 本デザインシステムのアクセシビリティ方針。
  JIS X 8341-3:2016 の「非干渉の達成基準」「必須の達成基準」「個別対応」の枠組みに沿って、
  デザインシステム側が担保していること・利用者側で個別に担保が必要なことを整理したチェックリスト
- [`docs/usage-wpf.md`](docs/usage-wpf.md) — WPF プロジェクトへのコピペ手順、`App.xaml` への
  MergedDictionaries 記述、スタイルキーの使用例、`ThemeManager` でのテーマ切替、
  Noto Sans JP 同梱手順
- [`docs/usage-maui.md`](docs/usage-maui.md) — .NET MAUI プロジェクトへのコピペ手順、
  ワークロード導入とビルド検証手順(未検証の注意書きあり)、`UseDesignSystem()` の使い方、
  `DsCheckBox` / `DsTextField` の使用例、テーマ切替、フォント登録手順
- [`docs/adding-a-platform.md`](docs/adding-a-platform.md) — WinUI 3 / Avalonia 等、
  新しいプラットフォームを追加する手順
- [`docs/component-spec.md`](docs/component-spec.md) — コンポーネント視覚仕様書
  (WPF / MAUI 実装者向け。共通の値・状態とプラットフォーム固有の差分)

## 参考にしたプロジェクト・ライセンスに関する注記

- デザイン言語は[デジタル庁デザインシステム](https://design.digital.go.jp/)に準拠しています。
  primitive カラーは同デザインシステムの公開トークン(`@digital-go-jp/design-tokens`)から
  `scripts/import-dads-colors.mjs` で取り込んでいます。
- コンポーネント実装(Button / Text Input / Checkbox の構成・状態設計)は sashimi-ui を参考にしています。
- 本リポジトリ自体には現時点で `LICENSE` ファイルが含まれていません。デジタル庁デザインシステムの
  トークン・ガイドラインや Noto Sans JP フォント(SIL Open Font License 1.1)など、
  参照・同梱する外部リソースにはそれぞれ個別のライセンスが適用されるため、
  再配布時は各ライセンス条項を確認してください。
