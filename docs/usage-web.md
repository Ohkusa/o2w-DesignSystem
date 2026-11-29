# Web(HTML/CSS)での利用方法

## ページの骨組み(メニューの形)は3つだけ

画面の骨組みとメニューは、次の3つから1つを選びます。**1つの製品の画面は、すべて同じ骨組みにそろえます**
(ログイン・初期設定の画面 `ds-console__auth` だけは骨組みの外に置けます)。ページごとに別の形を選んだり、
見本にない形のメニュー(上部の横一列・下のタブバー・畳める帯・丸い選択表示・開閉するカテゴリなど)を作ったりしません。

| 骨組み | 見本 | 使う場面 | メニュー |
| --- | --- | --- | --- |
| A. Webサイト | `web/templates/index.html` | 読む・伝えるページが複数ある | 48rem 以上は画面の高さの左の縦メニュー、未満は左上の三本線で開く(`ds-site.css` + `ds-site.js`) |
| B. 管理コンソール | `web/console/index.html` | 操作する管理画面 | 上部バーと左メニュー。55rem 以下は左上の三本線で開く(`ds-console.css` + `console.js`) |
| C. 簡易ヘッダー | `web/index.html` | メニューのいらない1ページの入口・資料 | なし。ロゴとリンク1〜2個(`ds-simple-header.css`) |

- A と B の HTML は見本(`web/_src/_partials/` の `site-header` / `console-topbar` / `console-sidebar`)をそのまま使い、項目の文字と行き先だけを変えます。
  項目のまとまりは、B では見出し(`ds-console__nav-label`)で分けます。
- 上部バーの中身は、どの製品も次の並びと書き方にそろえます(見本は `web/_src/_partials/console-topbar.html`、検索欄のある形は `web/console/parts.html`)。

  | 順 | 中身 | 書き方 |
  | --- | --- | --- |
  | 1 | 三本線(55rem 以下だけ) | `button.ds-menu-button.ds-console__menu-button`(`hidden` で置き、JS が出す) |
  | 2 | ロゴと製品名 | `a.ds-console__brand`。製品のロゴの svg(32×32、`currentColor`)と `<span>製品名 <span class="ds-console__brand-sub">Console</span></span>`。`aria-label="製品名 Console ホーム"`、行き先は製品のホーム |
  | 3 | 製品の説明 | `<div class="ds-console__workspace"><span>日本語の製品名 <span class="ds-console__muted">/ 管理コンソール</span></span></div>`(印 `workspace-icon` は付けない) |
  | 4 | 検索欄(全体検索がある製品だけ) | `form.ds-console__search` |
  | 5 | 右端の操作 | `div.ds-console__top-actions` の中に、製品固有のアイコンのボタン(`ds-console__icon-button`、`aria-label` 付き)、最後にアカウントの丸い印 |
  | 6 | アカウント(ログインのある製品だけ) | `details.ds-console__menu-anchor` > `summary.ds-console__avatar`(頭文字。`aria-label="アカウント(名前)"`)と `ds-console__menu`(名前と役割の `menu-head`、設定があればそのリンク、`data-separated` の「ログアウト」) |

  ダーク表示の切り替えボタンは置きません(2026年11月29日に決定)。ライト/ダークは OS の設定(`prefers-color-scheme`)に従います。
  上部バーに文字のリンクや文字のボタンを並べません。
- ページの間を行き来する必要が出たら、C ではなく A か B にします。C のヘッダーにメニューを並べません。
- 狭い画面向けに別のメニューを作りません。A・B とも、狭い画面では同じメニューを三本線で開きます。
- 確かめ方: `node scripts/check-layout.mjs <製品のフォルダ>` が、廃止した形のメニューを使っている箇所を一覧にします。

## 用途別の出発点

`web/index.html` から次の見本を選べます。画面構成の規約は [web-patterns.md](web-patterns.md) を参照してください。

| 用途 | 出発点 | 構成 |
| --- | --- | --- |
| 通常のWebサイト(A) | `web/templates/index.html` | 左の縦メニュー・本文・フッター。`ds-site.css` と `ds-site.js` を追加 |
| 管理コンソール(B) | `web/console/index.html` ほか 6 ページ | 上部バー・左メニュー・一覧。メニューの項目ごとに別ページ。`ds-console.css` と `console.js` を追加 |
| 入口・資料の1ページ(C) | `web/index.html` | 簡易ヘッダーと本文。`ds-simple-header.css` を追加 |
| スマホ向け部品 | `web/console/mobile.html` | 分類のチップ・表のカード表示・絞り込みの開閉・画面下に残る操作の列(骨組みは B)。`ds-mobile.css` を最後に追加 |
| コンソールの追加部品 | `web/console/parts.html` | ログイン・アカウント・検索・指標カード・入口タイル・項目一覧など(骨組みは B)。`ds-console-parts.css` を `ds-console.css` の後に追加 |
| 部品の状態確認 | `web/demo/index.html` | 既存コンポーネントカタログ(骨組みは C) |

いずれも `tokens.css` → `tokens.dark.css` → `ds-base.css` → 使用部品 → 用途別CSSの順で読み込みます。
コンソールのサンプル追加はページ内メモリだけに反映し、再読み込みで初期状態へ戻ります。実APIは呼び出しません。


このデザインシステムは npm パッケージとしては配布していません。
`web/` 配下のファイルを自分のプロジェクトへ **コピーして**利用してください。

## 1. コピーするファイル

```
web/tokens/tokens.css        トークン(ライト。CSSカスタムプロパティ、:root に定義。必須)
web/tokens/tokens.dark.css   トークン(ダーク差分。[data-theme="dark"] / prefers-color-scheme。画面だけ。必須)
web/css/ds-base.css          最小リセット(box-sizing正規化、フォーム要素へのフォント継承等。任意)

web/css/ds-button.css        Button
web/css/ds-text-input.css    Text Input(ラベル・補足・エラーテキストのスタイルも含む)
web/css/ds-checkbox.css      Checkbox
web/css/ds-typography.css    Typography(.ds-prose スコープ配下の見出し・段落・リスト等の素のHTML要素)
web/css/ds-link.css          Link
web/css/ds-table.css         Table
web/css/ds-form.css          フォーム補助部品一式(.ds-field/必須任意バッジ/ラジオ/セレクト/
                              テキストエリア/スイッチ/fieldset/エラーサマリー/output 等。
                              ds-text-input.css・ds-checkbox.css と組み合わせて使う)
web/css/ds-notification.css  Notification(通知バナー)
web/css/ds-breadcrumb.css    Breadcrumb(パンくずリスト)
web/css/ds-pagination.css    Pagination(ページ送り)
web/css/ds-accordion.css     Accordion(<details>/<summary> ベース。JS不要)
web/css/ds-dialog.css        Dialog(<dialog> ベース)
web/css/ds-tabs.css          Tabs の見た目(挙動は web/js/ds-tabs.js とセットで使う)
web/css/ds-badge.css         Badge
web/css/ds-card.css          Card
web/css/ds-progress.css      Progress / Meter

web/css/ds-layout.css        コンテナ・グリッド・セクション・フッター(ヘッダーとメニューは持たない)
web/css/ds-article.css       記事本文・記事一覧・定義リスト
web/css/ds-hero.css          中央寄せの紹介領域(.ds-hero)。通常サイトのホームにある
                              .ds-site__hero は ds-site.css 側で別に定義する
web/css/ds-site.css          骨組み A: 通常サイトの左の縦メニューと本文レイアウト。
                              共通部品・ds-layout.css・ds-page-header.css の後に読み込む
web/css/ds-console.css       骨組み B: コンソールの上部バー・左メニュー・一覧レイアウト。
                              共通部品CSSの後に読み込む
web/css/ds-console-parts.css コンソールの追加部品(検索欄・アカウント・メニュー・
                              指標カード・入口タイル・項目一覧・ログイン画面等)。
                              ds-console.css の後に読み込む。docs/local-design-system.md 参照
web/css/ds-simple-header.css 骨組み C: メニューのない1ページ用の簡易ヘッダー
web/css/ds-mobile.css        スマホ向け部品(チップ・表のカード表示・畳む領域・
                              画面下の操作の列・ページの先頭へ)。通常サイトとコンソールの両方で使う。
                              用途別CSSの後、最後に読み込む
web/css/ds-page-header.css   ページ最上部の見出し領域(.ds-page-header)とその下の本文領域
                              (.ds-page-panel)。背景は通常のページ背景のままで、罫線と余白
                              だけで区切る(色帯や食い込みはない)。アクセント色は見出し左の
                              縦棒(4px)にのみ使う。data-accent で決まる --ds-accent を利用する
web/css/ds-media-list.css    サムネイル付き記事一覧(お知らせ・研究成果等の一覧に使用)

web/js/ds-tabs.js            <ds-tabs> カスタム要素(ds-tabs.css とセット。Tabs を使う場合のみ必要)
web/js/ds-theme.js           ライト/ダークの切り替え(Webサイト・コンソール共通。切り替えボタンを置く画面で読み込む)
web/js/ds-site.js            通常サイトのメニュー・ヘッダー高の同期、
                              見本の検索・カテゴリ絞り込み・問い合わせ入力確認
web/console/console.js       コンソール見本の操作。見本を複製する場合にコピーする
```

**依存関係**: 共通部品は `tokens.css` / `tokens.dark.css` のトークンを参照します。
`ds-base.css` は最小リセットです。別のリセットを用いる場合は省略できますが、このリポジトリの
見本では `box-sizing` の正規化とフォーム要素へのフォント継承のために読み込んでいます。
フォームには `ds-form.css` と `ds-text-input.css` / `ds-checkbox.css` など、実際のマークアップで
使う部品を組み合わせてください。用途別の `ds-site.css` / `ds-console.css` は共通部品に重ねる
レイアウトであり、単独のCSSでは見本全体を再現できません。JavaScriptを組み合わせるものは次のとおりです。

- `ds-tabs.css` は `web/js/ds-tabs.js` とセットでコピーしてください(CSS単体でも表示は崩れ
  ませんが、キーボード操作・タブ切り替えの挙動は JS 側が担っています)。
- 通常サイトは `ds-site.css` と `ds-site.js` を組み合わせます。JavaScript無効時はナビと本文を
  常時表示し、検索・カテゴリ絞り込み・配色切替のUIを隠します。問い合わせ確認ボタンは無効になります。
- 通常サイトのメニューは左の縦メニューだけです。48rem 以上(縦長のタブレットを含む)では画面の高さの左の縦メニュー
  (幅 13rem、64rem 以上で 16rem。項目 1 行 48px 以上・16px・左寄せ)、48rem 未満では左上の三本線で開閉するメニューになります。
  以前の `data-nav="side"` は付けても付けなくても同じです(横一列のメニューは廃止しました)。
- ページの色: `<body class="ds-site" data-accent="1">`〜`"10"` で、セクションの色(`accent.1`〜`accent.10`)を選びます。
  1 青・2 緑・3 紫・4 赤・5 黄土・6 ライトブルー・7 シアン・8 オレンジ・9 マゼンタ・10 ライム。
  いずれも DADS の色(primitive)から、ライトでは白文字、ダークでは濃色文字と 4.5:1 以上になる段階を選んでいます(テスト済み)。
  隣り合うセクションには、色相の離れた番号(例: 1・2・8・9)を選ぶと見分けやすくなります。
- コンソールも同じ番号で `<body class="ds-console" data-accent="1">` と指定できます(`ds-console.css`)。左メニューの現在のページの塗りと、
  上部バーの下に留まる本文の帯に使います。付けなければ従来の見た目のままです。
  色は見出しのすぐ上(本文の先頭)に置き、スクロールしても本文の列の上端に留まる帯(高さ .375rem)と、メニューの現在のページ(縦メニューでは塗り、三本線のメニューでは左の線)に使います。
  見本の割り当ては ホーム・研究所について・お問い合わせ=1(青)、お知らせ=2(緑)、研究成果=3(紫)、採用情報=4(赤)、リンク集=5(黄土)。
  色だけで区別させず、項目名・太字・`aria-current` と組み合わせます。左の縦メニューは暗い帯(`sidebar.*`)です。
- コンソール見本は `ds-console.css` と `web/console/console.js` を組み合わせます。
  コピーする共通部品は `web/console/index.html` の読み込み一覧を参照してください。

`ds-page-header.css` は `.ds-page-header__title` 左の縦棒の色に、`data-accent` で決まるページの色 `--ds-accent`
(`ds-base.css`。未指定なら `accent-1`)を使います。通常サイトでは `ds-site.css` が見出しの縦棒を外し、本文最大幅を72remへ調整します。
`ds-media-list.css` の基本レイアウトは単独で使えますが、内部でバッジ等を使う場合は対応する部品CSSも必要です。

`tokens.css` / `tokens.dark.css` は `node build/build.mjs`(`npm run build`)による自動生成物で、
"Do not edit directly" のヘッダが付いています。編集が必要な場合はこのリポジトリ側の
`tokens/` を変更して再生成してください(`docs/tokens.md` 参照)。

## 2. HTML での読み込み

`<head>` 内で、**トークン → ベース → コンポーネント**の順に読み込みます。
ダークテーマの上書きが効くよう `tokens.css` の後に `tokens.dark.css` を読み込んでください。

```html
<link rel="stylesheet" href="tokens/tokens.css" />
<link rel="stylesheet" href="tokens/tokens.dark.css" />
<link rel="stylesheet" href="css/ds-base.css" />
<link rel="stylesheet" href="css/ds-button.css" />
<link rel="stylesheet" href="css/ds-text-input.css" />
<link rel="stylesheet" href="css/ds-checkbox.css" />
```

新しく追加したコンポーネント(Typography〜Progress)を使う場合も同じ順序で、必要な分だけ
`<link>` を追記してください。`ds-tabs.css` を使う場合は `<script src="js/ds-tabs.js" defer></script>`
も併せて読み込みます(読み込み順序は他のCSSと独立しており、`<head>` 内であればどこでも構いません)。
実際の読み込み例は `web/demo/` 配下の4ページ(後述)を参照してください。

```html
<link rel="stylesheet" href="css/ds-notification.css" />
<link rel="stylesheet" href="css/ds-tabs.css" />
<script src="js/ds-tabs.js" defer></script>
```

コンポーネントの意味付きの色には `--ds-color-text-body` 等の semantic トークンを使い、
`--ds-color-primitive-*` を直接参照しません。書体・寸法にも共通トークンを使います。
画面の最大幅など、既存トークンで定義していない構成上の寸法は用途別CSSに定義しています。

フォントは `body` に対して `ds-base.css` が `font-family: var(--ds-font-family-sans)` を設定します。
値は `"Noto Sans JP", "Yu Gothic UI", Meiryo, sans-serif` のフォールバックチェーンで、
Noto Sans JP のフォントファイル自体は同梱されていません(ネットワーク制限のため)。
Noto Sans JP を実際に表示したい場合は、別途 `@font-face` でフォントファイルを読み込むか、
Web フォント配信サービス経由で読み込んでください。

## 3. コンポーネントのマークアップ例

### Button(3バリアント × 通常/disabled)

```html
<!-- solid-fill -->
<button class="ds-button" data-variant="solid-fill" data-size="md">送信する</button>
<button class="ds-button" data-variant="solid-fill" data-size="md" disabled>送信する</button>

<!-- outline -->
<button class="ds-button" data-variant="outline" data-size="md">キャンセル</button>
<button class="ds-button" data-variant="outline" data-size="md" disabled>キャンセル</button>

<!-- text -->
<button class="ds-button" data-variant="text" data-size="md">詳細を見る</button>
<button class="ds-button" data-variant="text" data-size="md" disabled>詳細を見る</button>
```

取り消せない操作(削除など)のボタンは `data-tone="danger"` を足すと危険の色(`status.error`)になります。3 つの `data-variant` すべてで使えます。
disabled のときは通常の disabled の見た目です。色だけに頼らず、ボタンの文字で操作の内容を伝えます。

```html
<button class="ds-button" data-variant="solid-fill" data-tone="danger" type="button">削除する</button>
<button class="ds-button" data-variant="outline" data-tone="danger" type="button">削除する</button>
<button class="ds-button" data-variant="text" data-tone="danger" type="button">削除</button>
```

`data-size` は現時点では `"md"` のみサポートされています。hover / active はブラウザの疑似クラス
(`:hover` / `:active` / `:focus-visible`)で自動的に切り替わるため、マークアップ側での対応は不要です。

### Text Input(通常・エラー・disabled)

```html
<!-- 通常 -->
<label class="ds-label" for="name">氏名</label>
<input class="ds-text-input" data-size="md" id="name" type="text" placeholder="山田 太郎" />
<p class="ds-helper-text">姓名の間に全角スペースを入れてください。</p>

<!-- エラー状態: aria-invalid="true" を付与し、ds-error-text を表示する -->
<label class="ds-label" for="email">メールアドレス</label>
<input class="ds-text-input" data-size="md" id="email" type="email"
       value="invalid-mail" aria-invalid="true" aria-describedby="email-error" />
<p class="ds-error-text" id="email-error">メールアドレスの形式が正しくありません。</p>

<!-- disabled -->
<label class="ds-label" for="readonly">disabled</label>
<input class="ds-text-input" data-size="md" id="readonly" type="text"
       value="編集できません" disabled />
```

エラー状態は CSS の属性セレクタ `[aria-invalid="true"]` で判定しており、枠線幅が 1px → 2px に
太くなります(`box-sizing: border-box` のため外形サイズは変わりません)。
`aria-describedby` でエラーテキストの `id` を指定し、スクリーンリーダーに読み上げさせてください。

### Checkbox(未選択/選択済み × 通常/disabled)

```html
<label class="ds-checkbox-label">
  <input type="checkbox" class="ds-checkbox" data-size="md" />
  未選択(通常 / hover / focus)
</label>

<label class="ds-checkbox-label">
  <input type="checkbox" class="ds-checkbox" data-size="md" checked />
  選択済み(通常 / hover / focus)
</label>

<label class="ds-checkbox-label">
  <input type="checkbox" class="ds-checkbox" data-size="md" disabled />
  disabled(未選択)
</label>

<label class="ds-checkbox-label">
  <input type="checkbox" class="ds-checkbox" data-size="md" checked disabled />
  disabled(選択済み)
</label>
```

`<input type="checkbox">` を `appearance: none` で自前描画しているため、`class="ds-checkbox"` を
必ず `<input>` 側に、`class="ds-checkbox-label"` をラベル(`<label>`)側に付けてください。

以下、新規追加コンポーネントの最小マークアップ例です。より詳しい例・アクセシビリティ解説付きの
サンプルは `web/demo/basic.html`(Typography/Link/Table)・`web/demo/forms.html`(Form)・
`web/demo/components.html`(Notification〜Progress)を参照してください。

### Typography(`.ds-prose`)

```html
<div class="ds-prose">
  <h2>見出し</h2>
  <p>段落テキスト。<code>ds-typography.css</code> は <code>.ds-prose</code> 配下の
  見出し・段落・リスト・引用・コード等の素のHTML要素にスタイルを当てます。</p>
</div>
```

### Link

```html
<a class="ds-link" href="https://example.com">リンク文言(下線・hover・visited 対応)</a>

<!-- 外部リンク等、事前に性質を明示したいリンク -->
<a class="ds-link" href="https://example.com" data-external>
  外部サイト<span class="ds-visually-hidden">(外部サイトを別ウィンドウで開く)</span>
</a>
```

### Table

```html
<table class="ds-table" data-variant="striped">
  <caption>表のタイトル</caption>
  <thead>
    <tr><th scope="col">列見出し</th><th scope="col">列見出し</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">行見出し</th><td>セル</td></tr>
  </tbody>
</table>
```

`data-variant` は未指定・`"striped"`(縞模様)・`"bordered"`(全罫線)から選択します。列数が多く
横スクロールが発生する表は `<div class="ds-table-scroll" tabindex="0" role="region" aria-label="…">`
で囲んでください。

行とセルの状態は次のように書きます。

```html
<tr aria-current="true">…</tr>   <!-- いま詳細を表示している行。背景と左端の線で示す。role="grid" の表では aria-selected="true" -->
<tr data-muted>…</tr>            <!-- 淡い行(読み取り専用など)。文字を補足の色にする。理由は行の中の文字でも書く -->
<th scope="col" class="ds-table__num">在庫</th>
<td class="ds-table__num">1,280</td>  <!-- 数字を右にそろえる(列見出しにも付ける) -->

<!-- セルの中に選択肢と更新ボタンを並べる -->
<td>
  <form class="ds-table__inline-form">
    <label class="ds-visually-hidden" for="vendor-1">単3形 乾電池の発注先</label>
    <span class="ds-select-wrapper"><select class="ds-select" id="vendor-1">…</select></span>
    <button class="ds-button" data-variant="outline" type="submit">更新</button>
  </form>
</td>
```

`aria-selected` は `role="grid"` / `"treegrid"` の行でだけ正しい属性です。ふつうの表で「選んだ行」を示すときは `aria-current="true"` を使い、
行の中にも「詳細を表示中」などの文字(読み上げ専用でもよい)を置きます。

管理コンソールの表のセルの二行目の補足 `ds-console__cell-sub`(品番・識別子など)は 14px で、長ければ折り返します。

### Form(`ds-form.css`。`ds-text-input.css` / `ds-checkbox.css` と組み合わせて使用)

```html
<div class="ds-field">
  <label class="ds-label" for="name">
    お名前<span class="ds-required-badge">必須</span>
  </label>
  <input class="ds-text-input" id="name" type="text" autocomplete="name" required>
</div>

<label class="ds-radio-label">
  <input type="radio" class="ds-radio" name="group" value="a" checked>
  選択肢A
</label>

<span class="ds-select-wrapper">
  <select class="ds-select" id="fruit">
    <option value="">選択してください</option>
    <option value="mikan">みかん</option>
  </select>
</span>

<textarea class="ds-textarea" id="message"></textarea>

<label class="ds-switch-label">
  <input type="checkbox" role="switch" class="ds-switch" aria-checked="false">
  スイッチのラベル
</label>

<fieldset class="ds-fieldset">
  <legend>グループの見出し</legend>
  <div class="ds-fieldset__options"><!-- ラジオ/チェックボックスを縦積み --></div>
</fieldset>

<div class="ds-error-summary" role="alert">
  <p class="ds-error-summary__title">入力内容に 1 件のエラーがあります</p>
  <ul><li><a href="#name">お名前: 必須項目です</a></li></ul>
</div>
```

`.ds-required-badge` / `.ds-optional-badge` は色だけでなくテキストで必須・任意を示します。
`type="range"` / `"color"` / `"file"` は `class="ds-text-input"` と組み合わせると `ds-form.css` が
ブラウザ既定の見た目を個別に補正します(トラック・ノブ・ファイル選択ボタン等)。

### Notification

```html
<div class="ds-notification" data-variant="info" role="status">
  <span class="ds-notification__icon" aria-hidden="true"></span>
  <div class="ds-notification__body">
    <p class="ds-notification__label">情報</p>
    <p class="ds-notification__title">タイトル</p>
    <p class="ds-notification__text">本文</p>
  </div>
</div>
```

`data-variant` は `"info"` / `"success"` / `"warning"` / `"error"` から選択します。種別は必ず
`.ds-notification__label` の文字ラベルでも伝えてください(色のみに依存しない)。動的に挿入する
場合は緊急度に応じて `role="status"`(丁寧な通知)/ `role="alert"`(即時通知)を使い分けます。

**操作の結果を知らせる欄。** 保存・削除などの結果を知らせるときは、`role="status"` の欄 `ds-notification-region` を
ページを開いたときから空で置き、結果が出たら中に `ds-notification` を入れます。読み上げは欄の中身が変わったときに起きるため、
欄そのものを後から足したり `display: none` にしたりしません。空の欄は高さを取りません(静的な HTML では中に空白も書かない)。

```html
<div class="ds-notification-region" role="status"></div>

<!-- 結果が出たら、中にこれを入れる -->
<div class="ds-notification" data-variant="success">
  <span class="ds-notification__icon" aria-hidden="true"></span>
  <div class="ds-notification__body">
    <p class="ds-notification__label">成功</p>
    <p class="ds-notification__title">保存しました</p>
  </div>
</div>
```

本文に段落・箇条書き・ボタンを並べるときは、`ds-notification__body` の中に `p.ds-notification__text`・`ul`(`ol`)・
`<div class="ds-notification__actions">` を置きます。間隔は CSS が決めます(見本は `web/console/parts.html`)。

### Breadcrumb

```html
<nav class="ds-breadcrumb" aria-label="現在位置">
  <ol>
    <li><a class="ds-link" href="/">ホーム</a></li>
    <li><span aria-current="page">現在のページ</span></li>
  </ol>
</nav>
```

URL を持たない階層(画面の中で表示を切り替えるだけの階層など)は、`<a>` の代わりに `<button type="button">` を置けます。
見た目はリンクと同じ(下線つき・44px)で、押したときの処理は製品側で書きます。

```html
<li><button type="button">ドキュメント</button></li>
```

### Pagination

```html
<nav class="ds-pagination" aria-label="ページ送り">
  <ul>
    <li><a class="ds-pagination__link" href="#" aria-current="page" aria-label="1ページ目(現在のページ)">1</a></li>
    <li><a class="ds-pagination__link" href="#" aria-label="2ページ目">2</a></li>
  </ul>
</nav>
```

前へ・次へは `ds-pagination__link--prev` / `--next` を足します(枠線つき、文字の「前へ」「次へ」を必ず書く)。
ページ番号を並べず前・次のボタンだけで送る画面は、`button.ds-pagination__link` と、位置を示す `ds-pagination__status` を使います。
先頭・末尾で押せないときは、button は `disabled`、a は `aria-disabled="true"` を付けて `href` を外します。

```html
<nav class="ds-pagination" aria-label="ページ送り">
  <ul>
    <li><button type="button" class="ds-pagination__link ds-pagination__link--prev" disabled><span aria-hidden="true">←</span> 前へ</button></li>
    <li><span class="ds-pagination__status">1 / 5 ページ</span></li>
    <li><button type="button" class="ds-pagination__link ds-pagination__link--next">次へ <span aria-hidden="true">→</span></button></li>
  </ul>
</nav>
```

### Accordion

```html
<details class="ds-accordion" name="faq-group" open>
  <summary class="ds-accordion__summary">見出し文</summary>
  <div class="ds-accordion__content">本文</div>
</details>
```

ネイティブの `<details>`/`<summary>` を使うため JavaScript は不要です。同じ `name` 属性を持つ
複数の `<details>` は排他的に開閉します(1つ開くと他が自動的に閉じる)。

### Dialog

```html
<button type="button" class="ds-button" data-variant="solid-fill" id="open-dialog">開く</button>

<dialog class="ds-dialog" id="my-dialog" aria-labelledby="my-dialog-title">
  <form method="dialog" class="ds-dialog__body">
    <h2 id="my-dialog-title" class="ds-dialog__title">見出し</h2>
    <p>本文</p>
    <div class="ds-dialog__actions">
      <button type="submit" class="ds-button" data-variant="outline" value="cancel" autofocus>キャンセル</button>
      <button type="submit" class="ds-button" data-variant="solid-fill" value="ok">OK</button>
    </div>
  </form>
</dialog>

<script>
  document.getElementById('open-dialog').addEventListener('click', () => {
    document.getElementById('my-dialog').showModal();
  });
</script>
```

`showModal()` で開くとフォーカスの閉じ込め・ESCキーでの解除・閉じた後のフォーカス復帰はすべて
ブラウザが自動で行うため、独自のフォーカストラップ実装は不要です。

### Tabs(`ds-tabs.css` + `web/js/ds-tabs.js` が必須)

```html
<ds-tabs class="ds-tabs">
  <div role="tablist" aria-label="タブの説明">
    <a role="tab" id="tab-1" href="#panel-1" aria-controls="panel-1" aria-selected="true">タブ1</a>
    <a role="tab" id="tab-2" href="#panel-2" aria-controls="panel-2" aria-selected="false">タブ2</a>
  </div>
  <div role="tabpanel" id="panel-1" aria-labelledby="tab-1">内容1</div>
  <div role="tabpanel" id="panel-2" aria-labelledby="tab-2">内容2</div>
</ds-tabs>
```

`role` / `aria-*` / `href="#panel-id"` は静的HTMLの時点ですべて書いてください。`<ds-tabs>` カスタム
要素(Shadow DOM不使用)が矢印キー操作とロービングタブインデックスを付加します。JS無効時はタブが
通常のページ内リンクとして機能し、`hidden` 属性が付かないため全パネルが縦に並んだまま読めます。

### Badge

```html
<span class="ds-badge" data-variant="info">受付中</span>
```

`data-variant` は `"info"` / `"success"` / `"warning"` / `"error"` / `"neutral"` から選択します。
バッジ内のテキスト自体が状態を表す言葉であることを前提とし、色のみに意味を持たせないでください。

アイコンを付けるときは、文字の前に `svg`(または `.ds-badge__icon`)を置きます。大きさは文字に合わせて 1em になり、文字との間が空きます。
バッジを並べるとき(ラベルの一覧・凡例など)は `ul.ds-badge-list` に入れます。折り返して並び、長いラベルも折り返します。

```html
<span class="ds-badge" data-variant="success"><svg aria-hidden="true" focusable="false" viewBox="0 0 16 16">…</svg>稼働中</span>

<ul class="ds-badge-list" aria-label="ラベル">
  <li><span class="ds-badge" data-variant="neutral">env=prod</span></li>
  <li><span class="ds-badge" data-variant="neutral">team=infra</span></li>
</ul>
```

### Card

```html
<article class="ds-card">
  <h3 class="ds-card__title">
    <a class="ds-card__link" href="/news/123">遷移先の内容を表すリンク文言</a>
  </h3>
  <p class="ds-card__text">概要の説明文…</p>
</article>
```

見出し内のリンク1つに `::after` 疑似要素でクリック領域をカード全体に拡張しています。副リンクを
追加する場合は `.ds-card__secondary-link` を使ってください(`position: relative` + `z-index` で
個別にクリック可能)。

### Progress / Meter

```html
<p id="upload-label">アップロード中</p>
<progress class="ds-progress" value="68" max="100" aria-labelledby="upload-label"></progress>
<p>68%完了</p>

<meter class="ds-meter" value="6.4" min="0" max="10" aria-labelledby="storage-label"></meter>
```

`<progress>` は `value` 属性を省略すると不確定な進捗表示になります。`<meter>` は進捗ではなく
決められた範囲内の現在値(使用容量など)を表す要素で、`<progress>` とは意味が異なります。
視覚的にも「◯◯%完了」等のテキストを併記し、value/max 属性のみに依存しないでください。

### Media List(サムネイル付き記事一覧)

```html
<ul class="ds-media-list">
  <li class="ds-media-item">
    <img class="ds-media-item__thumb" src="data:image/svg+xml,..." alt="">
    <div class="ds-media-item__body">
      <div class="ds-media-item__meta">
        <time class="ds-media-item__date" datetime="2026-04-01">2026年4月1日</time>
        <span class="ds-badge" data-variant="info">お知らせ</span>
      </div>
      <p class="ds-media-item__title"><a href="/news/1">記事タイトル(遷移先がわかる具体的な文言)</a></p>
      <p class="ds-media-item__excerpt">本文の抜粋…</p>
    </div>
    <span class="ds-media-item__arrow" aria-hidden="true"></span>
  </li>
</ul>
```

タイトルリンクの `::after` で項目全体をクリック領域に拡張しているため(stretched link
パターン)、1項目内に他のリンクを含めないでください。48rem以上ではサムネイル/本文/矢印の3カラム、
48rem未満ではサムネイルを上・本文を下に積む1カラムに切り替わります。

通常サイトの `ds-site.css` を重ねると、サムネイルと矢印は非表示になり、本文1列の一覧になります。
上記3カラムは `ds-media-list.css` 単体の仕様です。

### コンソールの追加部品(`ds-console-parts.css`)

複数の管理コンソールで同じ形になっていた部品をまとめたものです。全部品の見本は
`web/console/parts.html`、元になった製品と移行表は [local-design-system.md](local-design-system.md) にあります。

```html
<!-- 上部バーの検索欄。input の代わりに外側の枠でフォーカスを示す -->
<form class="ds-console__search" role="search">
  <label class="ds-console__search-field">
    <svg aria-hidden="true">…</svg>
    <span class="ds-console__sr-only">リソースと機能を検索</span>
    <input type="search" name="q">
  </label>
</form>

<!-- アカウントのメニュー(details/summary。JS 不要) -->
<details class="ds-console__menu-anchor">
  <summary class="ds-console__avatar" aria-label="アカウント(山田 花子)">山</summary>
  <div class="ds-console__menu">
    <a class="ds-console__menu-item" href="/settings">アカウントの設定</a>
    <button class="ds-console__menu-item" type="button" data-separated>ログアウト</button>
  </div>
</details>

<!-- 見出しの下の文字ボタン -->
<div class="ds-console__page-actions">
  <button class="ds-button" data-variant="text" type="button">作成</button>
  <button class="ds-button" data-variant="text" data-tone="danger" type="button">削除</button>
</div>

<!-- 項目と値 -->
<dl class="ds-console__meta">
  <dt>識別子</dt><dd class="ds-console__mono">svc-7f3a91c2</dd>
</dl>

<!-- 入口のタイル(状態は点の色と文字で示す) -->
<ul class="ds-console__tiles">
  <li><a class="ds-console__tile" href="/service-a" data-status="error">
    <span class="ds-console__tile-icon" aria-hidden="true">…</span>
    <span class="ds-console__tile-name">認証基盤</span>
    <span class="ds-console__tile-status"><span class="ds-console__dot" data-status="error" aria-hidden="true"></span>停止中</span>
  </a></li>
</ul>
```

- アイコンだけのボタン(`ds-console__icon-button`・`ds-console__avatar`)には `aria-label` を付けます。
  DADS はボタンをアイコンとラベルの組み合わせで作るとしているため、上部バー以外では文字付きのボタンを使います([例外の扱い](local-design-system.md))。
- 上部バーに検索欄を置くと、55rem 以下で行が増えます。JavaScript を使う画面では、`console.js` と同じく
  上部バーの高さを測って `--console-header-height` に設定し、左メニューとページ内リンクの移動先が隠れないようにします。
- 55rem 以下では、上部バーの先頭(ロゴの左)に三本線のボタン `ds-console__menu-button` を置くと、ロゴの図形とメニュー見出しの行が消え、
  このボタンで左メニュー(`<details id="console-navigation">`)を開閉します。ボタンは `hidden` で書き、JavaScript が外します。
  JavaScript が動かない環境では従来どおり見出しの行で開閉できます。`aria-controls="console-navigation"` と `aria-expanded` を付け、
  Escape で閉じます(`console.js` を参照)。広い画面でメニューを畳む機能は作りません。
- 使用量の帯 `ds-console__capacity` は `style="--value: 62"` で長さを決めます。値は必ず文字でも表示します。
- **印刷。** `ds-console.css` は印刷のとき、上部バー・左メニュー・色の帯・スキップリンク・フッターを隠し、左メニューの格子を解いて本文だけを紙の幅で並べます。
  横にスクロールする表(`ds-table-scroll`)は切らずに印刷し、表の見出しはページごとに繰り返します。
  画面だけで使う操作(印刷ボタン・絞り込みなど)は `data-print="hide"` を付けると印刷しません。
  ダーク表示のまま印刷しても、ライトの配色で印刷されます(`tokens.dark.css` のダークの値は画面だけに当たります。4章)。
- ログイン画面 `ds-console__auth` は、コンソールの骨格(上部バー・左ナビ)の外に置きます。
  多段の初期設定など、入力欄を2列に並べる画面は `data-width="wide"` で広い版(52rem)にします。中は `ds-console__form-grid` で並べ、
  ボタンは `ds-console__actions` に並べます(広い版のこの中の送信ボタンは、全幅にせず文字の幅にします)。
- 入口のタイルを名前だけで詰めて並べるときは、`<ul class="ds-console__tiles" data-size="compact">` にします(高さ 44px 以上)。
  状態・補足(`ds-console__tile-status`・`__tile-note`)は表示しないので、要るときは通常のタイルにします。
- **並べ方。** 一覧と詳細を左右に並べるときは `<div class="ds-console__split">`(左 2:右 3)に 2 つの `ds-console__panel` を入れます。
  右側を補足の欄にするときは `data-layout="aside"`(右が 16〜22rem)にし、ヘルプは `<aside class="ds-console__help" aria-labelledby="…">` に書きます。
  どちらも 75rem 以下では上下に積みます(HTML の順。一覧・本文を先に書く)。
- **3列のフォーム。** `<div class="ds-console__form-grid" data-columns="3">`。75rem 以下は 2 列、55rem 以下は 1 列です。
  `ds-console__form`(幅 42rem まで)の中には置きません。
- **期間の行。** `<fieldset class="ds-console__range"><legend class="ds-label">期間</legend><div class="ds-console__range-fields">開始の入力欄 `
  `<span aria-hidden="true">〜</span>` 終了の入力欄</div></fieldset>`。開始・終了の入力欄には、それぞれ読み上げ用のラベル(開始日・終了日)を付けます。
- ラベルの札(`key=value` など)は `ds-badge` を `ul.ds-badge-list` に並べます(Badge の節)。
- **読み込み中。** `<div class="ds-console__loading" role="status"><span class="ds-console__spinner" aria-hidden="true"></span><p>読み込んでいます</p></div>`。
  回る輪は飾りで、状態は必ず文字で伝えます。画面全体のときは `data-size="page"`。動きを減らす設定(`prefers-reduced-motion`)では回しません。
- **項目の「?」の説明。** `<details class="ds-console__infotip"><summary aria-label="〇〇の説明"><span aria-hidden="true">?</span></summary><div class="ds-console__infotip-body">…</div></details>`
  をラベルの後ろ(`label` の外)に置きます。ラベルと同じ行に並べるときは、両方を `<div class="ds-console__label-row">` で囲みます。押して開閉します(44px。JavaScript 不要。Escape では閉じません)。
  40rem 以下では浮かせずその場に開きます。入力に必須の情報は説明の中だけに書かず、`ds-helper-text` などにも書きます。
- 取り消せない操作の欄 `ds-console__danger-zone` の見出しは、文書の構造に合わせて `h2` でも `h3` でも同じ見た目です。
  ボタンは `data-tone="danger"` の outline にします。

### スマホ向け部品(`ds-mobile.css`)

狭い画面向けの部品です。狭い画面の切り替え幅は
40rem(640px)です。見本は `web/console/mobile.html` です。ノッチ等の安全領域を使うため、viewport に `viewport-fit=cover` を指定します。

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">

<!-- メニューは骨組み B(上部バーと左メニュー)のまま。スマホ専用のメニュー(下のタブバーなど)は作らない -->

<!-- 分類のチップ。狭い画面では横にスクロールする -->
<ul class="ds-chips" aria-label="分類で絞り込む">
  <li><button type="button" aria-pressed="true">すべて <small>6</small></button></li>
  <li><button type="button" aria-pressed="false">電池 <small>2</small></button></li>
</ul>

<!-- 表のカード表示。表示を変えても表として読み上げられるよう role を明示する -->
<table class="ds-table" data-mobile="cards" role="table">
  <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">品名</th>…</tr></thead>
  <tbody role="rowgroup"><tr role="row">
    <td role="cell" data-cell="title">単3形 乾電池</td>
    <td role="cell" data-label="置き場所">棚A</td>
    <td role="cell" data-cell="actions"><button class="ds-button" data-variant="outline" type="button" aria-label="単3形 乾電池を 1 増やす">＋</button></td>
  </tr></tbody>
</table>

<!-- 狭い画面で畳む絞り込み条件(JS が hidden を外し、data-open と aria-expanded を切り替える) -->
<button class="ds-button ds-mobile-toggle" data-variant="outline" type="button" aria-expanded="false" aria-controls="more" hidden>条件</button>
<div class="ds-mobile-collapse" id="more">…</div>

<!-- フォームの操作。狭い画面では画面下に残る -->
<div class="ds-sticky-actions"><button class="ds-button" data-variant="solid-fill" type="submit">登録する</button></div>

<!-- 一覧の区切り(上位数件＋もっと見る)と、ページの先頭へ -->
<div class="ds-more"><h2>発注が必要な品目</h2><a class="ds-link" data-standalone href="/reorder">すべて見る</a></div>
<p class="ds-back-to-top"><a href="#main">ページの先頭へ</a></p>
```

- 文中ではなく単独で置くリンクは `data-standalone` を付けると、44×44px の押せる範囲になります。
  リンクだけの箇条書きは `<ul class="ds-link-list">` にすると同じ扱いになります。文中のリンクには付けません。
- `viewport-fit=cover` を指定する場合は `ds-mobile.css` を読み込みます。左右(body の余白)と下(画面下の操作の列)の安全領域を空けます。
- 画面下の操作の列がある画面では、フォーカスした要素が隠れないようスクロールの下端を空けます(自動)。
- 分類のチップは一覧の絞り込みに使います。ページの間を移動するメニューの代わりには使いません。
- 狭い画面で見た目だけ文字を隠すには `ds-visually-hidden-narrow` を使います(読み上げの名前は残る)。
  `ds-hide-narrow` は表示も読み上げも消すため、ほかの場所でもわかる補足だけに使います。
- 表のカード表示で値が空の欄は、`data-empty` を付けると表示しません。

### ページヘッダー(`ds-page-header.css`)

`.ds-page-header__title` の下には、公開日・カテゴリ等の補助情報を横並びにする
`.ds-page-header__meta` や、主要な行動導線(ボタン)をまとめる `.ds-page-header__actions` を
必要に応じて追加できます。`.ds-page-panel` は記事本文などで行長をさらに絞りたい場合、
`data-width="narrow"` を付けると直下要素の `max-width` が 64rem から 45rem になります。
`web/templates/news-detail.html` では `__meta` / `data-width="narrow"` を使用しています。
通常サイトは `ds-site.css` で標準幅を72rem、記事本文を45remに調整し、左の縦メニューと組み合わせています。

- `.ds-page-header__title` 左の縦棒(4px)は、`data-accent`(`1`〜`10`)で選んだページの色になります。
  ページ見出し自体の背景・文字色はアクセント色に左右されず、常に本文色のままです。

### グラフの系列の色(トークン `--ds-color-chart-1`〜`8`)

グラフの線・棒・点の色は `var(--ds-color-chart-1)` から順に使います。ライト/ダークの両方で背景と 3:1 以上、
隣り合う系列の色の差が、一般的な色覚と P型・D型・T型の見え方(模擬)のどれでも大きくなるように並べています(テスト済み。値は [tokens.md](tokens.md))。

- 色だけで系列を区別させません。線の形(実線・破線)・点の形・凡例の文字・値の表示を組み合わせます。
- 軸・目盛・凡例の文字は `--ds-color-text-body` / `--ds-color-text-secondary` にし、系列の色を文字に使いません。
- 9 系列以上は色を足さず、系列を分けるか、線の形で区別します。

```html
<svg role="img" aria-labelledby="cpu-title">
  <title id="cpu-title">CPU の使用率(直近 1 時間)</title>
  <polyline points="…" fill="none" stroke="var(--ds-color-chart-1)" stroke-width="2"/>
  <polyline points="…" fill="none" stroke="var(--ds-color-chart-2)" stroke-width="2" stroke-dasharray="6 4"/>
</svg>
```

## 4. ダークテーマの切り替え(`data-theme` 属性)

`tokens.dark.css` は2種類のセレクタでダーク値を上書きします(`build/formats/css-themed.mjs` 参照)。

- `@media screen { [data-theme="dark"] { ... } }` — `<html>` 要素などに `data-theme="dark"` を明示指定すると常にダークになる。
- `@media screen and (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ... } }` —
  `data-theme="light"` が明示されていない場合、OS 側がダークモードならダークになる(自動追従)。

どちらも `screen` に限ります。印刷では背景が出ないため、ダークの淡い文字のままだと白い紙に薄く出ます。
そのため印刷では常にライトの値になります。製品の CSS でダークのときだけの色を書く場合も、同じく `@media screen` の中に書いてください。

したがって、JavaScript でのテーマ切り替えは `<html>` 要素の `data-theme` 属性を
`"light"` / `"dark"` に設定するか、削除する(OS 設定に委ねる = 自動)だけで完結します。

```html
<script>
  function applyTheme(choice) {
    // choice: "light" | "dark" | "auto"
    if (choice === "auto") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", choice);
    }
  }
</script>
```

### 切り替えボタン(`web/js/ds-theme.js`)

切り替えボタンを置く画面は `ds-theme.js` を読み込みます。ボタンは次のどれかで指定し、HTML では `hidden` にしておきます
(JavaScript が動くときだけ表示されます)。

```html
<button type="button" data-ds-theme-toggle aria-pressed="false" hidden>ダーク表示</button>
<!-- 互換: class="ds-site__theme"、id="theme-toggle" も同じ扱い -->
```

- 押すとライトとダークが入れ替わり、`<html data-theme>` と `aria-pressed`(ダークのとき `true`)が変わります。
  選んだ表示は `localStorage` に保存します。保存名は既定で Webサイト(`.ds-site`)が `ds-site-theme`、それ以外が `ds-console-theme` で、
  `<html data-ds-theme-storage="...">` で変えられます。まだ選んでいないときは OS の設定に従います。
- **後から描かれたボタンにも効きます。** クリックは `document` で受け、ボタンが DOM に加わると `hidden` を外して `aria-pressed` を合わせます。
  React などの SPA で、ログインの後に描くボタンや、ログアウトと再ログインで作り直すボタンにも、製品側の処理は要りません。
- 何度読み込まれても 2 回目以降は何もしません(`window.dsTheme` があれば終わる)。
- `window.dsTheme` から次の関数を使えます。ふつうは使わなくて構いません。
  - `sync()`: ボタンの `hidden` と `aria-pressed` を合わせ直す
  - `toggle()`: 切り替える
  - `isDark()`: いまダーク表示か
- ボタンのクリックを製品側で処理したいときは、その処理で `event.preventDefault()` を呼ぶと `ds-theme.js` は切り替えません。
  ボタンやその親で `event.stopPropagation()` を呼ぶと、クリックが `document` まで届かないため切り替わりません。

**React(Vite など)での読み込み方。** 配色を React の描画より前に決めるため、`index.html` で読み込むのがおすすめです。
保存名は読み込んだときに決まるので、body の class を後から付ける画面では `<html>` に保存名を書きます。

```html
<!-- index.html -->
<html lang="ja" data-ds-theme-storage="ds-console-theme">
<head>
  <script src="/vendor/design-system/web/js/ds-theme.js" defer></script>
</head>
```

`index.html` に書けないときは、入口のファイルで読み込むだけでも動きます(描画の後に配色が変わる一瞬が出ることがあります)。

```jsx
// main.tsx
import '../vendor/design-system/web/js/ds-theme.js'; // 読み込むだけ。何も取り出さない

// ボタンは普通に描く。クリックの処理や状態は書かない
<button type="button" className="ds-console__icon-button" data-ds-theme-toggle aria-pressed="false" aria-label="ダーク表示" hidden>…</button>
```

`hidden` を外すのは、ボタンが DOM に加わって最初の 1 回だけです(作り直したボタンは新しいボタンとして扱います)。
製品がわざと `hidden` にしたボタンは隠れたままです。`aria-pressed` は、React が描き直しても次の DOM の変化で合わせ直します。
すぐに合わせたいときは `window.dsTheme?.sync()` を呼びます。

## 5. プレビューページの開き方

`web/preview/index.html` は Primitive/Semantic カラーパレットと、Button/Text Input/Checkbox の
全バリアント・状態を1ページで確認できるショーケースです。相対パスでトークン・CSSを読み込んでいるため、
`web/` ディレクトリ構成を保ったまま、ブラウザで直接開くか、簡易HTTPサーバーで配信してください。

```bash
# 例: ブラウザで直接開く(Windows)
start web/preview/index.html

# 例: 簡易HTTPサーバー経由(推奨。file:// では一部ブラウザ挙動が変わる場合がある)
npx serve web
# → http://localhost:3000/preview/ にアクセス
```

ページ右上の「ライト / ダーク / 自動」ボタンで `data-theme` 属性を切り替えられます。
hover / active は静的ページのため、実際にマウスカーソルを合わせて確認してください。

## 6. デモサイトの開き方

`web/demo/` は、本デザインシステムのコンポーネントを実際のページの中で使った4ページ構成の
デモサイトです(ホーム `index.html`、基本要素 `basic.html`、フォーム `forms.html`、
コンポーネント `components.html`)。プレビューページ(トークン一覧・3コンポーネントの状態
マトリクス)とは異なり、こちらは各コンポーネントを組み合わせた実践的なマークアップ例と、
JIS X 8341-3:2016 の達成基準番号付きのアクセシビリティ解説をセットで確認できます。

ビルドや依存パッケージのインストールは不要で、完全にオフラインで動作します(外部URLへの依存なし、
画像はすべてインラインSVGの data URI)。相対パスでトークン・CSSを読み込んでいるため、`web/`
ディレクトリ構成を保ったまま開いてください。

```bash
# 例: ブラウザで直接開く(Windows)
start web/demo/index.html

# 例: 簡易HTTPサーバー経由
npx serve web
# → http://localhost:3000/demo/ にアクセス
```

各ページ右上の「テーマ」セレクトでライト/ダーク/自動を切り替えられます(選択内容は
`localStorage` に保存され、次回訪問時にも引き継がれます)。デモサイト専用の `demo.css` /
`demo.js`(ページ骨格・テーマ切替の保存のみを担当)はコンポーネント自体のスタイルには関与せず、
コピー対象は引き続き本書「1. コピーするファイル」に挙げた `web/tokens/` と `web/css/` /
`web/js/` のみです。

## 7. サイトテンプレート(`web/templates/`)の開き方と使い分け

`web/templates/` は、`web/demo/` とは別の、**左の縦メニュー(狭い画面では三本線で開くメニュー)**
を備えた9ファイル構成のサイトテンプレート集です(トップページ・固定ページ・お知らせ一覧/詳細・
研究成果一覧・雛形 `_shell-example.html`)。詳細は [`web/templates/README.md`](../web/templates/README.md)
を参照してください。

`<body class="ds-site">` と見本のヘッダー・ナビ・`main` の構造を保ち、共通CSSの後に
`ds-site.css`、`defer` 付きで `ds-site.js` を読み込んでください。

48rem 以上ではメニューが画面の高さの左列になり、本文だけがスクロールします。48rem 未満ではヘッダーが `sticky` で上端に留まります。
見本の注記帯(`ds-site__utility`)は本番では使わないため、見本から外しました。
狭い画面の高いヘッダーは画面高の75%を上限に内部スクロールし、アンカー移動用の余白は
`ResizeObserver` で実際の高さに追従します。メニューは非モーダルで、本文への操作を妨げません。
配色はOS設定へ追従します。切り替えボタンが必要な製品は、`<button type="button" class="ds-site__theme" aria-pressed="false" hidden>ダーク表示</button>` を置き、`ds-theme.js` を読み込むと有効になります(見本には置いていません)。
選択は `ds-site-theme` に保存しますが、自動へ戻すUIはありません。部品カタログの3択セレクトとは異なります。

```bash
# 例: ブラウザで直接開く(Windows)
start web/templates/index.html
```

**`web/demo/` と `web/templates/` の使い分け**:

- **`web/demo/`**: 個々のコンポーネント(Button/Form/Notification等)の見た目・状態・アクセシビリティ
  解説をコンポーネント単位で確認するためのカタログです。テーマ切替UI付きで、新しいコンポーネントを
  使う前の挙動確認・マークアップのコピー元として使います。骨組みは C(簡易ヘッダー)で、
  ページ間の移動は本文のページ一覧とパンくずで行います。
- **`web/templates/`**: 実際にサイトを1つ構築する際の出発点です。左の縦メニュー・ページヘッダー・
  フッター等、ページを横断する骨格が最初から組まれており、新しいページは
  `web/templates/README.md` の手順に従って既存ページ(または `_shell-example.html`)を複製して作ります。
- **`web/console/`**: 上部バー・左メニューと操作中心の一覧を備えた管理画面の出発点です。
  データはサンプルで、実際のサーバー操作は行いません。

個別コンポーネントだけを既存の別プロジェクトへ組み込みたい場合は本書「1. コピーするファイル」に
従い必要なCSS/JSだけをコピーし、サイトを新規に立ち上げたい場合は `web/templates/` を出発点として
複製する、という使い分けになります。
