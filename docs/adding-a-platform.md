# 新しいプラットフォームの追加方法(WinUI 3 / Avalonia 等)

本書は、現在の Web / WPF / MAUI に加えて新しいプラットフォーム(例: WinUI 3、Avalonia)向けの
トークン出力を追加する際の手順を、`build/` の既存実装をもとにまとめたものです。

## 0. 全体構成のおさらい

- `build/config.mjs`: トークンソース設定、transform 一覧、出力先パス(`OUTPUT`)などの定数を定義。
- `build/build.mjs`: 実際にビルドを行うエントリポイント。`createInstance(theme)` が
  light/dark それぞれの `StyleDictionary` インスタンスを作り、`platforms` に
  プラットフォームごとの `files`(destination・format・filter)を設定する。
- `build/transforms/xaml.mjs`: WPF/MAUI 共通の XAML 系 transform(`name/ds-pascal` /
  `color/ds-xaml-argb` / `dimension/ds-double` / `attribute/ds-xaml-type`)を登録する。
- `build/formats/*.mjs`: 出力フォーマット本体(`css/ds-dark`、`xaml/ds-wpf`、`xaml/ds-maui`)。

新しいプラットフォームを追加する作業は、大きく分けて
「(a) 既存の transform/format を流用できるか判断する」→「(b) 必要なら新しい format を書く」→
「(c) `config.mjs` に出力先を追加する」→「(d) `build.mjs` の `createInstance` / 合成処理に配線する」→
「(e) テストへ組み込む」という流れになります。

## 1. `build/config.mjs` へのプラットフォーム追加

1. `OUTPUT` オブジェクトに新しいプラットフォームのキーを追加し、出力ファイルパスを定義する。

   ```js
   export const OUTPUT = {
     web: { /* ... */ },
     wpf: { /* ... */ },
     maui: { /* ... */ },
     winui: {
       colorsPrimitive: "winui/src/DesignSystem.WinUI3/Themes/Tokens.Colors.Primitive.xaml",
       colorsLight: "winui/src/DesignSystem.WinUI3/Themes/Tokens.Colors.Light.xaml",
       colorsDark: "winui/src/DesignSystem.WinUI3/Themes/Tokens.Colors.Dark.xaml",
       dimensions: "winui/src/DesignSystem.WinUI3/Themes/Tokens.Dimensions.xaml",
       typography: "winui/src/DesignSystem.WinUI3/Themes/Tokens.Typography.xaml",
     },
   };
   ```

2. transform をどのグループから流用するか決める(下記「2. フォーマット流用方法」参照)。
   XAML 系(WinUI 3 など)であれば既存の `XAML_TRANSFORMS` をそのまま再利用できる可能性が高く、
   CSS に近い出力(例: Web Components 向けなど)であれば `CSS_TRANSFORMS` / `CSS_DARK_TRANSFORMS` を
   流用します。

3. 新しいフィルタが必要な場合(例: プラットフォーム固有の型を除外したい等)は
   `isColorToken` 等の既存フィルタ関数と同じ形(`(token, options) => boolean`)で追加する。

## 2. フォーマット流用方法

`build/transforms/xaml.mjs` の transform(名前を PascalCase 化する `name/ds-pascal`、
`#AARRGGBB` に変換する `color/ds-xaml-argb`、数値文字列化する `dimension/ds-double`、
CornerRadius/Thickness 等の型情報を付与する `attribute/ds-xaml-type`)は XAML 全般に共通する
変換であり、WinUI 3 はもちろん、（`xmlns` こそ異なるものの XAML ベースである）多くの
.NET UI フレームワークで流用できます。**変換ロジック(transform)とファイル書式(format)は
分離されている**ため、新しいプラットフォーム用に必要なのは基本的に **format(出力の文字列組み立て)
だけ**です。

1. `build/formats/wpf-xaml.mjs` をコピーして `build/formats/winui-xaml.mjs`(仮)を作る。
2. `name` を `"xaml/ds-winui"` のように一意なものに変える。
3. `WPF_XMLNS` に相当する定数(名前空間宣言)を対象プラットフォームのものに差し替える。
4. `renderColorToken` / `renderDimensionToken` / `renderTypographyToken` の出力する要素・型を、
   対象プラットフォームの XAML パーサが解釈できる型に合わせて調整する(次節の差分ポイント参照)。
5. `build/build.mjs` の先頭で `StyleDictionary.registerFormat(xamlDsWinUiFormat)` のように登録する
   (`registerXamlTransforms(StyleDictionary)` の直後、他の `registerFormat` 呼び出しと並べる)。

Web 向けに CSS 系の出力を追加する場合は `build/formats/css-themed.mjs` が参考になります。
ライト側は Style Dictionary 標準の `css/variables` フォーマットがそのまま使えるため
新規実装は不要で、ダーク差分(`[data-theme="dark"]` 等のセレクタでラップする部分)のみ
`css-themed.mjs` と同様の自作フォーマットが必要になります。

## 3. `build/build.mjs` への配線

`createInstance(theme)` 内の `platforms` オブジェクトに、新しいプラットフォームのエントリを追加します。
WPF は「light ビルドで primitive色・light色・寸法・タイポグラフィ・4ファイルを出力し、
dark ビルドでは semantic色の差分ファイル1つだけを出力する」という非対称な構成になっているため
(`wpfFiles` の `isDark` 分岐を参照)、新しいプラットフォームも同様の分岐が必要です。

- **WPF 方式(テーマごとに ResourceDictionary を丸ごと差し替える)を踏襲する場合**:
  `wpfFiles` と同じパターンで、`isDark` に応じて出力ファイルを出し分ける。
  `ThemeManager` 相当のテーマ切り替えクラスは手書きで用意する(WPF の `ThemeManager.cs` が参考実装)。
- **MAUI 方式(light/dark の解決値を1ファイルに `Light`/`Dark` サフィックス付きで同居させる)を
  踏襲する場合**: 通常の `platforms.files` の仕組みではなく `buildMauiResources()` のように
  `sdLight.getPlatformTokens(...)` と `sdDark.getPlatformTokens(...)` を両方取得し、
  トークン名に `Light`/`Dark` サフィックスを付けて1つの配列にまとめてから、
  format 関数を直接1回呼び出して書き出す専用処理を追加する。

  WinUI 3 の場合、`ResourceDictionary.ThemeDictionaries`(`"Light"` / `"Dark"` キー付きの
  ネストされた `ResourceDictionary`)というプラットフォームネイティブな仕組みが存在するため、
  WPF 方式・MAUI 方式のどちらでもなく「1ファイル内に `ThemeDictionaries` として light/dark を
  両方埋め込む」第三の出力形にする選択肢もあります。この場合は `buildMauiResources` に近い
  「format を直接呼び出す」アプローチをベースに、format 側の出力テンプレートを
  `ThemeDictionaries` 構造に変更してください。採用する方式はプラットフォームの流儀に
  合わせて判断する必要があり、このリポジトリのコードだけでは一意に決まりません。

## 4. WPF フォーマット(`xaml/ds-wpf`)との差分ポイント

新しいプラットフォーム用の format を書く際、`build/formats/wpf-xaml.mjs` からの主な差分ポイントは
以下のとおりです(`build/formats/maui-xaml.mjs` 冒頭のコメントが WPF→MAUI の差分を明記しており、
同様の観点で確認してください)。

| 観点 | WPF (`xaml/ds-wpf`) | 新プラットフォームで確認すべきこと |
| --- | --- | --- |
| xmlns | `http://schemas.microsoft.com/winfx/2006/xaml/presentation` 他 | 対象フレームワークの XAML 名前空間 |
| 色の型 | `<Color>` + `<SolidColorBrush ... po:Freeze="True"/>` のペアを両方出力 | Brush 型が別途必要か(MAUI は `Color` のみ出力し、`Brush` 化は `Styles/Brushes.xaml` に分離している)。`po:Freeze` に相当する最適化機構の有無 |
| 寸法の型 | `sys:Double` / `Thickness` / `CornerRadius`(`xamlTypes` 属性で複数型を出し分け) | 対象フレームワークにも同名の型があるか。無ければ `x:Double` 等の代替型で出力する(MAUI は `sys:Double` が無いため `x:Double` を使っている) |
| フォントウェイト | `<FontWeight>` 型がそのまま使える | 型が無い場合は数値(`x:Double`)で代用する(MAUI の対応を参照) |
| フォントファミリー | `<FontFamily>` 型に配列を `", "` 結合した文字列を渡す | 論理フォント名(エイリアス)方式を取るか(MAUI は `toMauiFontAlias` で1語に詰めた論理名の `x:String` を出力し、実体の登録はアプリ側の `ConfigureFonts` に委ねている) |
| shadow | 出力対象外(`type === "shadow"` は skip) | 対象フレームワークで shadow をリソースとして表現できるか。表現できないなら同様に除外するか、別途変換ロジックを書く |
| 改行コード | 最終的に `\r\n` へ一括変換(`.gitattributes` / `.editorconfig` で XAML は CRLF 指定) | 新しい出力ファイルの拡張子も `.gitattributes` の対象になっているか確認する |
| 参照コメント | エイリアス由来の値には元の参照パスを XML コメントとして残す(`referenceComment`) | 同様の可読性配慮を入れるかは任意だが、既存2フォーマットとの一貫性のため推奨 |

## 5. テストへの組み込み

`build/tests/build.test.mjs` の `FILES` 配列(`{ label, path, kind }`)に新しい出力ファイルを
追加すると、以下が自動的に検証対象になります。

- ファイルが空でないこと
- (`kind: "xaml"` の場合)開閉タグの対応が取れていること(簡易整形式チェック)
- `[object Object]` / `undefined` / 未解決の `{xxx.yyy}` 参照 / `NaN` が含まれていないこと
- スナップショット比較(`node --test --test-update-snapshots build/tests/*.test.mjs` で初回スナップショットを作成)

さらに `package.json` の `check` スクリプト(`npm run check`)は、生成物のディレクトリを
明示的に列挙して `git diff --exit-code` しているため、新しいプラットフォームの出力ディレクトリも
このコマンドに追加してください。

```json
"check": "npm run build && git diff --exit-code web/tokens wpf/src/DesignSystem.Wpf/Themes maui/src/DesignSystem.Maui/Resources/Tokens winui/src/DesignSystem.WinUI3/Themes"
```

## 6. コンポーネント実装・ドキュメント

トークン出力ができたら、`docs/component-spec.md`(視覚仕様。既存・変更不可)に従って
Button / Text Input / Checkbox のスタイルを新しいプラットフォームで実装し、
`docs/usage-wpf.md` や `docs/usage-maui.md` と同じ構成で `docs/usage-<platform>.md` を作成し、
`README.md` のドキュメント一覧にリンクを追加してください。
