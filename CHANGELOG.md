# 変更履歴

利用するプロジェクト(git サブモジュールとして参照)に影響する変更を書きます。
サブモジュールを更新する前に、ここで「利用側で必要な対応」を確認してください。
見本ページ(`web/templates/`・`web/console/`)だけの変更は書きません。

## 未リリース

### 利用側で必要な対応

- **管理コンソールの上部バーを1つの形にそろえました。** 並びと書き方は [`docs/usage-web.md`](docs/usage-web.md) の B の説明にある表のとおりです
  (三本線 → ロゴと「製品名 Console」→ 製品の説明 → 検索欄 → 製品固有のアイコンのボタン → アカウントの丸い印)。
  **ダーク表示の切り替えボタンは置きません。** ライト/ダークは OS の設定に従います。切り替えボタンと、保存した配色を読む処理(`ds-theme.js` の読み込み、
  保存名を移す自前のスクリプト)を外してください。見本の共通部品 `console-theme-icon-button` は削除しました。

- **ページの骨組み(メニューの形)を3つだけにしました。** 1つの製品の画面は、すべて同じ骨組みにそろえてください
  (ログイン・初期設定の画面 `ds-console__auth` を除く)。詳しくは [`docs/usage-web.md`](docs/usage-web.md) の「ページの骨組みは3つだけ」。
  - A. Webサイト: `web/templates/index.html`(左の縦メニュー、48rem 未満は三本線)
  - B. 管理コンソール: `web/console/index.html`(上部バーと左メニュー、55rem 以下は三本線)
  - C. 簡易ヘッダー: `web/index.html`(メニューなし。新しい `ds-simple-header.css`)

  次のものは**削除**しました。使っている画面は、右の形に置き換えてください。
  `node web/vendor/design-system/scripts/check-layout.mjs src`(サブモジュールの場所に合わせる)で使っている箇所がわかります。

  | 削除したもの | 置き換え先 |
  | --- | --- |
  | `ds-shell.css`・`web/js/ds-drawer.js`(アプリシェル) | A(`ds-site`)か B(`ds-console`) |
  | `ds-layout.css` の `.ds-site-header`・`.ds-site-nav`、`web/js/ds-nav.js` | A のヘッダー(`web/_src/_partials/site-header.html`) |
  | `ds-site` の横一列のメニュー(`data-nav` なしの既定) | 左の縦メニュー。`.ds-site` だけで縦メニューになる(`data-nav="side"` は不要、残しても同じ) |
  | `ds-mobile.css` の `.ds-tabbar`・`.ds-tabbar__badge`(下のタブバー) | B の左メニュー。件数は `ds-console__nav-count` |
  | `ds-console-parts.css` の `.ds-console__topnav`(上部バーの横並びナビ) | B の左メニュー(`web/_src/_partials/console-sidebar.html`) |
  | `.ds-console__nav-group`(開閉するカテゴリ) | `<p class="ds-console__nav-label">` の見出しで分ける |
  | `nav[data-variant="pill"]`(丸い選択表示)、`body[data-nav="collapsed"]`・`.ds-console__nav-text`(畳んだ帯) | B の左メニューの既定の見た目(畳まない) |
  | `--shell-accent` | `--ds-accent`(`data-accent` で決まる。`ds-page-header.css` もこちらを使う) |

- **`ds-base.css` が必須になりました。** 部品共通のものをここへ移しました。
  - `.ds-visually-hidden`(`ds-link.css` から移動。別名 `.ds-console__sr-only`)
  - `.ds-skip-link`(`ds-layout.css` から移動。`position: fixed` に統一。別名 `.ds-console__skip`)
  - 三本線のボタン `.ds-menu-button`(別名 `.ds-site__toggle`)
  - ページの色 `--ds-accent` と `data-accent="1"`〜`"10"`、本文上の帯
- **ライト/ダークの切り替えは `web/js/ds-theme.js` に分けました。** `ds-site.js` からは切り替えの処理を外しています。
  切り替えボタン(`.ds-site__theme`・`#theme-toggle`・`[data-ds-theme-toggle]`)を置く画面は `ds-theme.js` を読み込んでください。
  保存名(`ds-site-theme` / `ds-console-theme`)は従来のままです。
- **`.ds-site__toggle`(Webサイトのメニューボタン)の見た目が変わりました。** 狭い画面ではヘッダー左端の 44px の三本線(開くと ×)になり、
  文字は読み上げ用になります。HTML ではボタンを `ds-site__brand` より前に置いてください(古い順序でも左に表示されます)。
- **`ds-theme.js` のボタンを製品側で動かしていた画面は、その処理を外してください。** 後から描いたボタンにも `ds-theme.js` が効くようになったため、
  製品側でもクリックで切り替えると 2 回切り替わって元に戻ります。どうしても製品側で処理するときは、その処理で `event.preventDefault()` を呼びます。
  ボタンやその親のクリックで `event.stopPropagation()` を呼んでいると、切り替わらなくなります。
- **製品側で補っていた部品を、デザインシステムの部品に置き換えてください。** 一覧は [`docs/local-design-system.md`](docs/local-design-system.md) の5章
  「2026年11月29日の追加で、次の自前の部品も置き換えられます」。置き換えたら、製品側の補いの CSS を消します。
- **見た目が変わる点を画面で確かめてください。**
  - チェックボックス・ラジオ・スイッチのラベルが 44px の高さになり、縦に並べた選択肢の間が広がります。
  - 表の `ds-console__cell-sub` が 14px になり、折り返します(行が高くなることがあります)。
  - `ds-pagination__link--prev` / `--next` に枠線が付きます。
  - リンクで書いた `ds-console__menu-item`・`ds-console__tile`・`ds-console__icon-button`・`ds-console__avatar`・`a.ds-button` が、リンクの色でなく部品の色になります。
  - 管理コンソールを印刷すると、上部バー・左メニュー・色の帯・フッターが消えます。
  - ダーク表示の画面を印刷すると、ライトの配色で印刷されます(`tokens.dark.css` のダークの値は画面だけに当たるようにしました)。
    製品側でダーク表示の印刷を補う指定(`@media print` でライトの色に戻すなど)を書いていた場合は、消してください。
    製品の CSS で `[data-theme="dark"]` や `prefers-color-scheme: dark` に色を書いている箇所も、印刷に当たらないよう `@media screen` の中に入れてください。

### 追加

- 製品から要望のあった部品(見本は `web/console/parts.html` の「製品から要望のあった部品」)
  - 見出しと「？」の行 `ds-console__heading-row`、legend のすぐ後ろに置いた `ds-console__infotip`
  - 表の中でも切れずに開く「？」 `ds-console__infotip-button` + `ds-console__infotip-popover`(popover。JS 不要)
  - 印刷のときだけ出す `data-print="only"`
  - 絞り込みのボタンの並び(`ds-console__filters` の中の `ds-console__actions`)
  - サーバーが描いた通知の入れ物 `ds-notification-stack`(role を付けない)
  - 表のセルの太字の1行目 `ds-console__cell-main`
  - 表の中のアイコン付きの名前 `ds-console__entry` / `ds-console__entry-icon`(44px)
  - 色の意味を持たない補足の帯 `ds-console__note`
  - 幅の広いダイアログ `ds-console__dialog[data-width="wide"]`(最大 62rem)
- トークン
  - `color.accent.6`〜`10`(ライトブルー・シアン・オレンジ・マゼンタ・ライム)と、その元になる DADS の色相(light-blue・cyan・lime・orange・magenta)
  - `color.sidebar.border`・`color.sidebar.hover-background`・`color.overlay.scrim`
  - `dimension.target-size.min`(44px)・`dimension.accent-band`(6px)
  - `font.family.mono`
- `ds-site.css`: 左の縦メニュー・ページの色(`data-accent`)
- `ds-simple-header.css`(骨組み C の簡易ヘッダー)
- `scripts/check-layout.mjs`(廃止した形のメニューと、骨組みの混在を見つける)
- `ds-console.css`: ページの色(`data-accent`)・狭い画面の三本線ボタン・`ds-console__link-list` ほか
- `ds-console-parts.css`(管理コンソールの追加部品)・`ds-mobile.css`(スマホ向け部品)
- `web/js/ds-theme.js`
  - 後から描かれた切り替えボタンにも効くようにしました(クリックを document で受け、DOM に加わったボタンの `hidden` と `aria-pressed` を合わせる)。
    何度読み込まれても二重に動きません。`window.dsTheme`(`sync()`・`toggle()`・`isDark()`)を公開します。
    ボタンの指定・保存名・OS の設定への追従は従来のままです([`docs/usage-web.md`](docs/usage-web.md)「切り替えボタン」。React での読み込み方も)。
- `ds-breadcrumb.css`: URL を持たない階層を `<button type="button">` で書けるようにしました(見た目はリンクと同じ、44px)。
- `ds-button.css`: 危険の色 `data-tone="danger"` を、solid-fill・outline・text のすべてで使えるようにしました
  (これまでは `ds-console__page-actions` の中の text だけ)。
- `ds-console-parts.css`: `ds-console__danger-zone` の見出しを `h2` でも使えるようにしました(`h3` と同じ見た目)。
- `ds-pagination.css`: 前へ・次へ `ds-pagination__link--prev` / `--next` の定義(これまでは使い方の説明だけで、定義がなかった。枠線つき)、
  `button.ds-pagination__link`、押せない状態(`disabled`・`aria-disabled="true"`)、位置の文字 `ds-pagination__status`。
- `ds-table.css`: 行の状態(選んだ行 `tr[aria-current="true"]`・`tr[aria-selected="true"]`、淡い行 `tr[data-muted]`)、
  数字を右にそろえるセル `ds-table__num`、セルの中のフォーム `ds-table__inline-form`。
- `ds-notification.css`: 操作の結果を知らせる欄 `ds-notification-region`(`role="status"`。空のときは高さを取らない)、
  本文の中の段落・箇条書き・操作の列 `ds-notification__actions` の間隔。
- `ds-console-parts.css`: 小さい入口のタイル `<ul class="ds-console__tiles" data-size="compact">`(名前だけ、高さ 44px 以上)、
  幅の広いログイン・初期設定の画面 `<main class="ds-console__auth" data-width="wide">`(52rem)。
- `ds-console.css`: 印刷の指定(上部バー・左メニュー・色の帯・スキップリンク・フッターを隠し、格子を解く。`data-print="hide"` で印刷しない要素を指定)。
  ダーク表示のままでも、ライトの配色で印刷されます。
- トークン `color.chart.1`〜`8`(グラフの系列の色。ライト/ダーク。背景と 3:1 以上。隣り合う系列の色の差を、一般的な色覚と P型・D型・T型の見え方の模擬でテスト済み)。
  WPF / MAUI のリソース(`DsColorChart1` など)にも出力します。
- `ds-badge.css`: バッジの中のアイコン(`svg`・`.ds-badge__icon`。1em、文字との間を空ける)、バッジの並び `ul.ds-badge-list`(ラベルの一覧など)。
- `ds-console-parts.css`: 並べ方の部品。一覧と詳細を左右に並べる `ds-console__split`(右を補足の欄にする `data-layout="aside"`)、
  右側のヘルプ欄 `ds-console__help`、3列のフォーム `ds-console__form-grid[data-columns="3"]`、期間の行 `ds-console__range`。
- `ds-console-parts.css`: 読み込み中の表示 `ds-console__loading`・`ds-console__spinner`、項目の「?」の説明 `ds-console__infotip`(details/summary)とラベルの行 `ds-console__label-row`。

### 変更

- `ds-console__lead`(見出しの下の説明文)を 15px から 16px にしました(本文は 16px 以上の決まりに合わせた)。
- 12px だった文字を、決まり(操作のラベルは 16px 以上、補足は 14px 以上)に合わせました。
  `ds-console__filters` のラベルは 16px、`ds-console__section-head` の `ds-console__muted` と `ds-console__results` は 14px です。
  絞り込みの欄が少し高くなります。表の識別子・時刻・分類ラベルの小さい文字は、これまでどおりの例外です(docs/local-design-system.md 3章)。
- `tokens.dark.css`: ダークの値を `@media screen` の中だけに出すようにしました(`[data-theme="dark"]` と `prefers-color-scheme: dark` の両方)。
  印刷では常にライトの値になり、ダーク表示のまま印刷しても白い紙に濃い文字で出ます。`ds-console.css` の `color-scheme: dark` も画面だけにしました。
- 44px の操作の大きさに合わせた変更(ボタンの最小幅、パンくず・フッターのリンクの高さなど)。
  一覧は [`docs/local-design-system.md`](docs/local-design-system.md) の「次回の `ds:sync` で製品の見た目が変わる点」。
- ダイアログの背後の半透明の黒は `color.overlay.scrim` を使うようにしました(色は同じ)。
- コンソールのパンくずは、Webサイトと共通の `ds-breadcrumb`(`<nav class="ds-breadcrumb ds-console__breadcrumb"><ol>…`、リンクは 44px)を使います。
  `ds-breadcrumb.css` の読み込みが必要です。旧マークアップ(`<div class="ds-console__breadcrumb">`)も従来どおり表示されます。
- `ds-checkbox-label`・`ds-radio-label`・`ds-switch-label` の高さを 44px 以上にしました(押せる大きさの下限。ラベル全体が押せる範囲)。
  縦に並べた選択肢の間が広がります。`ds-fieldset__options` に選択肢だけを並べたときは、間隔を詰めて 1 行 48px にしています。
- `ds-console.css`: 表のセルの二行目の補足 `ds-console__cell-sub` を 11px・折り返しなしから、14px・折り返しありにしました
  (品番などの補足に使える大きさ。[`docs/local-design-system.md`](docs/local-design-system.md) の「14px は付随的な情報に限る」に合わせた)。
  行が高くなることがあります。

### 修正

- 全体の検索欄の候補で、選んでいる候補を背景の色だけで示していました。左の太い線(`border-focused`)でも示すようにしました。
- ページ送りの「前へ」「次へ」の見本の `aria-label`(「前のページへ」など)が、見えている文字を含んでいませんでした(WCAG 2.5.3)。見本から外しました。製品で同じ書き方をしている場合は、`aria-label` を外してください。
- 見出しの行(`ds-console__section-head`)のすぐ後に `ds-console__empty` を置くと、線が二重になっていました。
- 空の `ds-notification-region` を flex・grid の gap の中に置くと、隙間ができていました。空のあいだは並びから外すようにしました(読み上げの欄としては残ります)。
- `ds-console.css`: `.ds-console a` のリンクの色が、`a.ds-button`・`a.ds-console__icon-button`・`a.ds-console__menu-item`・`a.ds-console__tile`・`a.ds-console__avatar` の色に勝っていた不具合。
  これらの部品には当てないようにしました(ほかのリンクの色と詳細度は従来のまま)。リンクで書いたメニューの項目は、本文の色になります。
- WPF / MAUI: 数字だけの 8 桁の色(例 `#00000080`)が `#AARRGGBB` に変換されなかった不具合。
- コンソール見本: 状態の絞り込みの選択肢の HTML の誤り。
