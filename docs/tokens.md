# デザイントークン仕様

本書はデザイントークン(`tokens/`)の構造・命名規約・一覧・変更手順をまとめたものです。
トークンは W3C DTCG (Design Tokens Community Group) 2025.10 形式の JSON で記述されており、
これが Web / WPF / MAUI 全プラットフォームの単一のソースです。

## 1. レイヤー構成(primitive / semantic の2層)

```
tokens/
  primitive/   プラットフォーム非依存の生の値(色相・寸法・書体・エレベーション)
    color.tokens.json
    dimension.tokens.json
    typography.tokens.json
    elevation.tokens.json
  semantic/    意味づけされたトークン。primitive を $value で参照(エイリアス)する
    color.light.tokens.json   ライトテーマの色
    color.dark.tokens.json    ダークテーマの色(color.light.tokens.json と同一パスを別値で定義)
    dimension.tokens.json     コントロール寸法・フォーカスリング寸法
    typography.tokens.json    本文/ラベル/ヘルパーの書体設定
```

- **primitive** は `color.primitive.{色相}.{階調}` のように、色そのものに意味を持たせない生値です。
- **semantic** は `color.background.primary` のように用途で名付けられ、`$value` で primitive を参照します。
  コンポーネントの色には semantic トークンを使い、primitive 色を直接参照しません。
  寸法・書体は、用途に対応する semantic トークンを優先し、共通の余白・文字サイズ等には
  `dimension.space.*` / `font.size.*` など既存の primitive トークンも使います
  ([Buttonの実装](../web/css/ds-button.css)参照)。
- ライト/ダークは **同一パスを別ファイルに定義**し、ビルド時に2系統(light 用・dark 用)の
  Style Dictionary インスタンスとしてそれぞれビルドします(`build/config.mjs` の `getSourceConfig`、
  `build/build.mjs` の `createInstance`)。

### 命名規約

| 種別 | パス例 | 備考 |
| --- | --- | --- |
| primitive 色 | `color.primitive.blue.900` | 色相: `blue` / `red` / `yellow` / `green` / `purple` / `solid-gray`。階調は基本 50〜1200 の13段階(`solid-gray` のみ12階調で、`420` / `536` という中間階調を持つ一方 1000/1100/1200 が無い。デジタル庁公開トークンの実データに合わせたもの) |
| primitive 白黒 | `color.primitive.white` / `color.primitive.black` | 階調なし |
| primitive 寸法 | `dimension.space.{n}` / `dimension.radius.{n}` / `dimension.border-width.{n}` | `space.{n}` は 4px グリッドの単位数で、値は n×4px(`space-2` = 8px、`space-8` = 32px)。`radius` / `border-width` の `n` は px 値そのもの |
| primitive 書体 | `font.family.{sans\|mono}` / `font.size.{px}` / `font.weight.{name}` / `font.line-height.{name}` | `mono` は識別子・コード・ログ用の等幅書体。MAUI では論理名 `CascadiaMono` になり、フォント登録がなければ標準書体で表示される |
| primitive エレベーション | `elevation.{1\|2\|4\|8}` | `$type: shadow`。WPF/MAUI の出力フォーマットでは非対応のため除外される(後述) |
| semantic 色 | `color.{background\|text\|action\|border\|status\|highlight\|focus\|accent\|sidebar}.{用途}` | |
| semantic 寸法 | `dimension.control.{height-md\|padding-x\|radius}` / `dimension.focus.{ring-width\|ring-offset}` / `dimension.target-size.min` | `target-size.min` は操作できる要素の下限 44px([local-design-system.md](local-design-system.md))。`dimension.accent-band` はページの色の帯の高さ(6px) |
| semantic 書体 | `typography.{body\|label\|helper}.{size\|weight\|line-height}` | |

### on- ペア命名

`color.text.on-fill` / `color.action.on-primary` のように `on-{背景用途}` という名前は
「その背景色の上に置く文字・アイコン色」を表します。たとえば `action.primary` と
`action.on-primary` は、ライトでは濃い青の背景(`#0017c1`)に白文字、ダークでは明るい青の
背景(`#7096f8`)に濃色文字(`#1a1a1a`)の組み合わせです。

これは塗りつぶした操作部品の配色です。ページの通常の本文は `background.primary` と
`text.body` を組み合わせ、ライトでは白背景に濃色文字、ダークでは暗い背景(`#1a1a1a`)に
明るい文字(`#e6e6e6`)になります。`on-` 色をページの本文色として流用しないでください。
名前の対応だけで任意の背景・状態に対するコントラストを保証できるわけではないため、
実際に組み合わせる前景と背景を検証します。

## 2. semantic トークン一覧(色。ライト/ダーク解決値付き)

一次情報は [ライトテーマ定義](../tokens/semantic/color.light.tokens.json) /
[ダークテーマ定義](../tokens/semantic/color.dark.tokens.json)です。以下の値は参照を解決した色です。
部品への適用方法は[コンポーネント視覚仕様](component-spec.md)を参照してください。

| トークン | ライト値 | ダーク値 | 説明 |
| --- | --- | --- | --- |
| `color.background.primary` | `#ffffff` | `#1a1a1a` | 背景色 基本 |
| `color.background.secondary` | `#f2f2f2` | `#333333` | 背景色 セカンダリ(区切り等) |
| `color.text.body` | `#1a1a1a` | `#e6e6e6` | 本文テキスト色 |
| `color.text.secondary` | `#4d4d4d` | `#b3b3b3` | 補足テキスト色 |
| `color.text.disabled` | `#999999` | `#666666` | 非活性テキスト色 |
| `color.text.link` | `#00118f` | `#9db7f9` | リンクテキスト色 |
| `color.text.link-hover` | `#000071` | `#c5d7fb` | リンクテキスト ホバー時 |
| `color.text.link-visited` | `#5109ad` | `#cda6ff` | 訪問済みリンクテキスト色(primitive purple 色相を使用) |
| `color.text.on-fill` | `#ffffff` | `#1a1a1a` | 塗りつぶし背景上のテキスト色 |
| `color.action.primary` | `#0017c1` | `#7096f8` | プライマリアクションの背景色 |
| `color.action.primary-hover` | `#00118f` | `#9db7f9` | プライマリアクション ホバー時 |
| `color.action.primary-active` | `#000071` | `#c5d7fb` | プライマリアクション 押下時。ダークではhoverより明るくし、塗り上の文字とsubtle-hover背景上の文字のコントラストを確保 |
| `color.action.on-primary` | `#ffffff` | `#1a1a1a` | プライマリアクション上のテキスト・アイコン色 |
| `color.action.subtle-hover` | `#e8f1fe` | `#333333` | outline/text ボタン等の控えめなホバー背景色(コンポーネント実装時に追加) |
| `color.border.default` | `#666666` | `#7f7f7f` | 枠線 基本 |
| `color.border.focused` | `#0017c1` | `#7096f8` | 枠線 フォーカス時 |
| `color.border.disabled` | `#b3b3b3` | `#4d4d4d` | 枠線 非活性 |
| `color.border.divider` | `#cccccc` | `#333333` | 区切り線 |
| `color.status.error` | `#ec0000` | `#ff5454` | エラー状態 |
| `color.status.error-hover` | `#ce0000` | `#ff7171` | エラー状態 ホバー時 |
| `color.status.success` | `#259d63` | `#51b883` | 成功状態 |
| `color.status.warning` | `#b78f00` | `#ebb700` | 警告状態 |
| `color.status.info` | `#0017c1` | `#9db7f9` | 情報通知 |
| `color.status.error-bg` | `#fdeeee` | `#620000` | エラー通知の背景色(通知・バッジ・エラーサマリー等の背景専用。文字色には使わない) |
| `color.status.success-bg` | `#e6f5ec` | `#032213` | 成功通知の背景色(用途は上記と同様) |
| `color.status.warning-bg` | `#fbf5e0` | `#604b00` | 警告通知の背景色(用途は上記と同様) |
| `color.status.info-bg` | `#e8f1fe` | `#000060` | 情報通知の背景色(用途は上記と同様) |
| `color.highlight.mark` | `#ffe380` | `#6e5600` | `mark` 要素等のハイライト背景色(前景は常に `color.text.body` のまま使う) |
| `color.focus.ring` | `#b78f00` | `#ebb700` | フォーカスリング色(黄色、デジタル庁デザインシステム準拠) |
| `color.accent.1` | `#0017c1` | `#7096f8` | セクション識別用アクセント1(ホーム/研究所について/お問い合わせ等) |
| `color.accent.2` | `#115a36` | `#51b883` | セクション識別用アクセント2(お知らせ一覧・詳細等) |
| `color.accent.3` | `#5109ad` | `#bb87ff` | セクション識別用アクセント3(研究成果等) |
| `color.accent.4` | `#a90000` | `#ff7171` | セクション識別用アクセント4(採用情報等) |
| `color.accent.5` | `#806300` | `#ffc700` | セクション識別用アクセント5(リンク集等) |
| `color.accent.6` | `#00428c` | `#57b8ff` | セクション識別用アクセント6(ライトブルー) |
| `color.accent.7` | `#006173` | `#2bc8e4` | セクション識別用アクセント7(シアン) |
| `color.accent.8` | `#8b3200` | `#ff8d44` | セクション識別用アクセント8(オレンジ) |
| `color.accent.9` | `#8b008b` | `#f661f6` | セクション識別用アクセント9(マゼンタ) |
| `color.accent.10` | `#3e5a00` | `#9ddd15` | セクション識別用アクセント10(ライム) |
| `color.accent.on-accent` | `#ffffff` | `#1a1a1a` | アクセント背景(帯・サイドバー現在地)上の文字・アイコン色。全アクセント色に対し4.5:1以上を確保 |
| `color.chart.1` | `#0017c1` | `#7096f8` | グラフの系列1。青(accent.1) |
| `color.chart.2` | `#a90000` | `#ff7171` | グラフの系列2。赤(accent.4) |
| `color.chart.3` | `#00428c` | `#57b8ff` | グラフの系列3。ライトブルー(accent.6) |
| `color.chart.4` | `#806300` | `#ffc700` | グラフの系列4。黄土(accent.5) |
| `color.chart.5` | `#006173` | `#2bc8e4` | グラフの系列5。シアン(accent.7) |
| `color.chart.6` | `#8b3200` | `#ff8d44` | グラフの系列6。オレンジ(accent.8) |
| `color.chart.7` | `#5109ad` | `#bb87ff` | グラフの系列7。紫(accent.3) |
| `color.chart.8` | `#115a36` | `#51b883` | グラフの系列8。緑(accent.2) |
| `color.sidebar.background` | `#1a1a1a` | `#000000` | アプリシェルのサイドバーナビ背景色。ダークテーマでは本文背景よりさらに暗くして境界を作る |
| `color.sidebar.text` | `#e6e6e6` | `#e6e6e6` | サイドバーナビの文字色 |
| `color.sidebar.text-hover` | `#ffffff` | `#ffffff` | サイドバーナビ ホバー時の文字色 |
| `color.sidebar.border` | `#4d4d4d` | `#333333` | サイドバーナビの項目の区切り線 |
| `color.sidebar.hover-background` | `#333333` | `#1a1a1a` | サイドバーナビ ホバー時の背景色 |
| `color.overlay.scrim` | `#00000080` | `#00000080` | ダイアログ・ドロワーの背後を覆う半透明の黒(CSS では `rgba(0, 0, 0, 0.5)`) |

> `color.chart.1`〜`8` はグラフの系列(線・棒・点)の色です。`accent.*` と同じ色を、隣り合う系列の色の差が、一般的な色覚と P型・D型・T型の見え方(模擬)のどれでも大きくなる順に並べています。
> 系列は 1 から順に使い、9 系列以上は色を足さずに線の形・印・凡例の文字で区別します。色だけに頼らず、
> 線の形(実線・破線)・点の形・凡例や値の文字でも系列がわかるようにします。グラフの文字(軸・凡例)は `text.body` / `text.secondary` を使い、系列の色を文字に使いません。

> `color.action.subtle-hover` は Web/WPF/MAUI のボタン実装時に新規追加された semantic トークンです。
> 経緯・コントラスト検証は `docs/component-spec.md` 末尾「追加トークン」の節を参照してください。

> `color.text.link-hover` / `color.text.link-visited` / `color.status.info` /
> `color.status.{error,success,warning,info}-bg` / `color.highlight.mark` は、Web デモサイト
> (`web/demo/`)向けに追加した新しいコンポーネント(Link / Notification / Badge 等)のために
> 追加された semantic トークンです。`status.*-bg` は彩度の高い状態色をそのまま本文サイズの文字色に
> 使うと WCAG AA(4.5:1)を満たせない組み合わせがあるための代替で、実装側では背景・枠線・アイコン背景
> にのみ使用し、文字色には常に `color.text.body` を使う方針です(`web/css/ds-notification.css` /
> `web/css/ds-badge.css` のコメント参照)。自動検証の対象は下記の組み合わせに限定されます。

寸法・書体の semantic トークンは `docs/component-spec.md` の「共通の寸法トークン」表、および
本書の命名規約表を参照してください(`dimension.control.height-md` = 48px など)。

### 自動コントラスト検証の範囲

[contrast.test.mjs](../build/tests/contrast.test.mjs) は、生成CSSの画面表示ではなく、
Style Dictionaryで解決したトークン値を使い、次の組み合わせをライト・ダークの両方で検証します。
トークン名は先頭の `color.` を省略しています。

| 対象 | 前景 | 背景 | 最低比 |
| --- | --- | --- | --- |
| 本文 | `text.body` | `background.primary` | 4.5:1 |
| 補足 | `text.secondary` | `background.primary` | 4.5:1 |
| 主操作のラベル(3組) | `action.on-primary` | `action.primary` / `action.primary-hover` / `action.primary-active` | 4.5:1 |
| outline/textボタンの通常文字 | `action.primary` | `background.primary` | 4.5:1 |
| outline/textボタンのhover・active文字(2組) | `action.primary-hover` / `action.primary-active` | `action.subtle-hover` | 4.5:1 |
| リンク | `text.link` | `background.primary` | 4.5:1 |
| エラー文字 | `status.error` | `background.primary` | 4.5:1 |
| アクセント上の文字(10組) | `accent.on-accent` | `accent.1`〜`accent.10`の各色 | 4.5:1 |
| サイドバーの文字(4組) | `sidebar.text` / `sidebar.text-hover` | `sidebar.background` / `sidebar.hover-background` | 4.5:1 |
| フォーカスの輪郭 | `focus.ring` | `background.primary` | 3:1 |
| 操作部品の枠 | `border.default` | `background.primary` | 3:1 |
| 主操作の塗り | `action.primary` | `background.primary` | 3:1 |
| グラフの系列(16組) | `chart.1`〜`chart.8` | `background.primary` / `background.secondary` | 3:1 |
| グラフの隣り合う系列(7組) | `chart.N` | `chart.N+1` | ΔE(CIE76)30 以上。一般的な色覚と P型・D型・T型の模擬(Machado ほか 2009)のそれぞれで |

上の表にない組み合わせは、このテストの対象外です。たとえば通知・バッジの背景、
ハイライト背景、リンクのhover/visited、セカンダリ背景上の通常文字は、
利用する組み合わせごとの検証を追加する必要があります。無効な操作の低コントラスト色を、
有効な操作や読ませる必要のある本文に使わないでください。

生成物の内容・形式・スナップショットは[build.test.mjs](../build/tests/build.test.mjs)が
別に検証します。これらのテストだけでは、完成ページの実際の重なり・フォーカス・操作・読み上げや
WCAG/JISへの適合を評価できません。ページの確認項目は[アクセシビリティ方針](accessibility.md)と
[WebパターンのQA](web-patterns.md#6-採用基準とqa)を参照してください。

## 3. トークンの追加・変更手順

1. `tokens/primitive/*.tokens.json` または `tokens/semantic/*.tokens.json` を編集する。
   - semantic 色の追加・削除は **`color.light.tokens.json` と `color.dark.tokens.json` の両方**で
     同一パスを揃えること。既存の色の値だけを変える場合は、対象テーマの定義を変更し、
     両テーマの参照とコントラストを確認すること。
   - 新規 primitive 階調・色相を追加する場合は `$type` / `$value` / `$description` を既存エントリに揃える。
2. `npm run build` を実行する(`node build/build.mjs`)。
   - `web/tokens/tokens.css` / `tokens.dark.css`
   - `wpf/src/DesignSystem.Wpf/Themes/Tokens.*.xaml`
   - `maui/src/DesignSystem.Maui/Resources/Tokens/Tokens.*.xaml`
   がすべて再生成されます(いずれも "Do not edit directly" ヘッダ付きの自動生成ファイルのため、
   生成物を直接編集しないこと)。
3. スナップショットテストを更新する。
   `build/tests/build.test.mjs` は Node.js の組み込みスナップショット機能
   (`t.assert.snapshot`)で生成物を検証しており、意図した差分であれば以下でスナップショットを
   更新してから確認する。

   ```bash
   npm run build
   node --test --test-update-snapshots build/tests/build.test.mjs
   npm test
   ```

4. `npm test` で生成物とコントラストのテストを実行する。
   上の「自動コントラスト検証の範囲」にある文字4.5:1以上・非文字3:1以上の組み合わせを
   ライト/ダーク双方で検証します。新しい配色や状態を導入した場合は、対応する前景/背景の
   ペアもテストに追加してください。テスト失敗をスナップショット更新だけで解消しないでください。
5. `npm run check` を実行し、再生成後の差分を確認する。
   現在のコマンドは、ビルド後に `web/tokens` / `wpf/src/DesignSystem.Wpf/Themes` /
   `maui/src/DesignSystem.Maui/Resources/Tokens` の `git diff --exit-code` を実行します。
   これは追跡済みファイルの作業ツリーとインデックスの差分を調べるもので、未追跡ファイルや
   ステージ済みの差分は検出しません。コミット漏れは `git status --short` と
   `git diff --cached` でも確認し、変更した定義・生成物・スナップショットを揃えて保存してください。

## 4. 残りの色相を追加する方法(`scripts/import-dads-colors.mjs`)

`scripts/import-dads-colors.mjs` は `@digital-go-jp/design-tokens` の公開 CSS
(`https://unpkg.com/@digital-go-jp/design-tokens/dist/tokens.css`)から primitive カラーを取得し、
`tokens/primitive/color.tokens.json` を DTCG 形式で書き出すスクリプトです。

現在の[スクリプト](../scripts/import-dads-colors.mjs)は
`STANDARD_HUES = ["blue", "red", "yellow", "green", "purple"]` の5色相を取り込みます。
これに加えて、名前空間が異なる `solid-gray` と `white` / `black` を別の正規表現で取り込みます。
保存済みのprimitive定義には標準5色相が各13階調、solid-grayが12階調、白・黒が各1色あります。
purpleは訪問済みリンク色(`color.text.link-visited`)等に使われています。

取得URLにはパッケージのバージョン指定がないため、再実行によって既存色の値も更新される可能性が
あります。取り込み前後の差分を確認し、採用した公開パッケージの版・取得日を記録してください。

デジタル庁デザインシステム側にこれ以外の色相(例: 追加のアクセントカラー等)が公開された場合、
以下の手順で取り込みます。

1. `scripts/import-dads-colors.mjs` の `STANDARD_HUES` 配列に新しい色相名を追加する
   (公開 CSS 変数名が `--color-primitive-{hue}-{step}` の形式に従っている前提。
   `solid-gray` のように命名規則が異なる色相は、専用の正規表現ブロックを追加で書く必要がある)。
2. `node scripts/import-dads-colors.mjs` を実行し、`tokens/primitive/color.tokens.json` を
   再生成する(このスクリプトはネットワークアクセスを行う)。
3. 新しい色相を使う semantic トークンが必要であれば `tokens/semantic/color.light.tokens.json` /
   `color.dark.tokens.json` に追記する。
4. 本書「3. トークンの追加・変更手順」の 2〜5 を実施する。

> 実データの階調数・名前空間には色相ごとの差異があるため(コメント参照)、新しい色相を追加する際は
> 実際に取得した CSS の変数名を確認したうえで正規表現を調整してください。

## 部品共通の CSS 変数(`ds-base.css`)

色や寸法の値はすべてトークン(`tokens/*.json` → `web/tokens/tokens.css`)の 1 か所で定義します。
差し替えるときはトークンの JSON を変えて `npm run build` を実行します。部品の CSS に色の値(`#…`・`rgba()`)を直接書きません。
部品をまたいで使う値は、`ds-base.css` が次の名前で配ります。

| 変数・クラス | 中身 | 使う部品 |
| --- | --- | --- |
| `--ds-accent` | `data-accent="1"`〜`"10"` を付けた要素の内側で `color.accent.N` に切り替わるページの色 | `ds-site`・`ds-console` の現在地の塗りと帯、`ds-page-header` の縦棒 |
| `--ds-focus-ring-offset-inset` | 項目の内側に描くフォーカスの枠の位置 | 灰色・色付きの面に置くメニュー項目 |
| `.ds-visually-hidden`(別名 `.ds-console__sr-only`) | 読み上げ専用の文字 | 全部品 |

メディアクエリの切り替え幅(47.99rem・55rem・40rem など)は CSS の制約で変数にできないため、各 CSS の先頭の説明に書いています。
