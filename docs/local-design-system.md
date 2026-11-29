# ローカルデザインシステムとしての位置づけ

本リポジトリは、[デジタル庁デザインシステム](https://design.digital.go.jp/dads/)(以下 DADS)を
もとにした**ローカルデザインシステム**です。

DADS は特定の組織のブランドを持たない「プラットフォーム型」のデザインシステムです。
導入先のデザイントークンを上書きし、必要な部品を選んだり加えたりして、導入先専用の
ローカルデザインシステムを作る前提で設計されています。ただし、アクセシビリティの骨格は
上書きしても保たなければなりません。本書は次の2つの資料をもとに、2026年11月28日に作成しました。

- デジタル庁ニュース「デジタル庁デザインシステムの使い方」(2026年11月26日)
  <https://digital-agency-news.digital.go.jp/articles/2026-11-26>
- DADS「ローカルデザインシステム(スタイルガイド)」(2026年10月14日更新)
  <https://design.digital.go.jp/dads/guidance/local-design-system/>

```
デジタル庁デザインシステム(DADS)
  └ 本リポジトリ(ローカルデザインシステム: トークン・部品・見本)
      └ 利用する製品
```

利用側は本リポジトリのファイルを無改変で取り込み(`ds:sync` 等)、足りない部分だけを
製品固有のCSSで補います。同じ形の補いが複数の製品で生まれた場合は、本リポジトリへ移します。

## 1. 編集した項目と現在の値

DADS が編集してよいとしている項目ごとに、本リポジトリの扱いを示します。値の一次情報は
`tokens/` の JSON です。

| 項目 | 本リポジトリの扱い | 参照先 |
| --- | --- | --- |
| カラー | DADS の primitive(5色相×13階調)を取り込み、semantic トークンで用途を定義。キーカラーは DADS の青のまま | `tokens/semantic/color.*.tokens.json`、[トークン規約](tokens.md) |
| タイポグラフィ | 本文16px・行間1.5。等幅書体 `font.family.mono` を追加(OS標準の書体のみ) | `tokens/primitive/typography.tokens.json` |
| 余白 | 4px を単位にした `dimension.space.{n}`(n×4px) | `tokens/primitive/dimension.tokens.json` |
| 角の形状 | 操作部品は8px(`dimension.control.radius`)。パネル・カードも8px | `tokens/semantic/dimension.tokens.json` |
| エレベーション | `elevation.1/2/4/8`。重なる要素(メニュー・候補・ダイアログ)だけに使う | `tokens/primitive/elevation.tokens.json` |
| リンクテキスト | DADS と同じ青系。下線を残す | `web/css/ds-link.css` |
| レイアウト | 通常のWebサイトとコンソールで構成と密度を分ける。ブレークポイントは 25rem・40rem・55rem・75rem | [Web・コンソールの規約](web-patterns.md) |
| コンポーネント | DADS の部品に加え、コンソールの骨格(`ds-console.css`)と追加部品(`ds-console-parts.css`)を定義 | 4章 |

## 2. 上書きしても守ること

次の要件は、トークンや部品を上書きしても下回ってはなりません。「確認方法」は現在の確認手段です。
自動テストで確認しているのはトークンの組み合わせだけで、ページ全体の適合を証明するものではありません。

| 要件 | 値 | 確認方法 |
| --- | --- | --- |
| 文字と背景のコントラスト | 4.5:1 以上 | `build/tests/contrast.test.mjs`(文字の組み合わせ・両テーマ) |
| 文字以外(枠線・状態の図形・塗り)のコントラスト | 3:1 以上 | 同上(非文字の組み合わせ・両テーマ)。区切り線は対象外(3章) |
| 重なる要素の境界 | 影に加えて 3:1 以上の枠線(`border-default`) | `ds-console-parts.css` のメニュー・検索候補で実装 |
| 意味を持つ色 | 成功・警告・エラー・情報と色の対応を変えない。文字やアイコンでも示す | 部品の作り(状態は記号と文字を併記) |
| 文字の大きさ | 本文と操作のラベルは 16px 以上。14px は付随的な情報に限り、14px 未満は原則使わない | 見本で確認。例外は3章 |
| 行の高さ | 読み物の本文は文字の大きさの 1.5 倍以上 | `typography.body.line-height` = 1.5 |
| ターゲットサイズ | 操作できる要素は 44×44px 以上(`--ds-dimension-target-size-min`)。標準のボタン・入力欄は 48px | 見本(`web/console/parts.html`)で寸法を確認 |
| フォーカスの表示 | 色(`--ds-color-focus-ring`)と太さを変えない。消さない | 部品CSSで共通トークンを参照 |
| 強制カラーモード | 背景色だけで示す状態・帯にも境界を与える | `ds-console-parts.css` の `forced-colors` に規則を書いた。強制カラーモードでの表示は未検証 |
| リンク | 色だけで区別しない(下線を残す)。ナビゲーション内の項目は位置と現在地表示で区別する | `ds-link.css`、`ds-console__tile-name` など |
| アイコン | ボタンはアイコンだけにせず、ラベルと組み合わせる(DADS の規定) | 例外は3章 |
| レイアウト | 画面幅に合わせて伸び縮みする。見た目の並びと読み上げの順序を揃える | `web/console/parts.html` を Chrome で 320px・375px・944px・1280px の幅にし、横のはみ出しがないことを確認(2026年11月28日)。200% 以上の拡大は未確認 |

## 3. 既知の課題と例外

- **フォーカスリングが灰色の面で 3:1 に届かない。** ライトテーマの黄色(`#b78f00`)は、白い面では 3.02:1 です。
  灰色の面(`background-secondary`、`#f2f2f2`)では 2.70:1 になります。DADS のフォーカス表示は黒と黄色の二重線です。
  本リポジトリは黄色1色のため、この差が出ています。全部品のフォーカス表示に関わるため、別途 DADS の
  二重線に揃える変更として扱います。それまでは、操作できる要素を灰色の面の上に置く場合、利用先で見え方を確認してください。
  この組み合わせは自動テストの対象から外し、テストのコメントに理由を書いています。
- **コンソールの補足文字(11〜13px)。** DADS では14px未満は原則として使いません。コンソールの表の識別子・時刻・
  分類ラベル(`ds-console.css`)は、例外として12px前後を使っています([Web・コンソールの規約](web-patterns.md) 3章)。
  表のセルの二行目の補足 `ds-console__cell-sub` は、品番などの読ませる補足に使うため 2026年11月29日に 11px から 14px(折り返す)にしました。
  新しく追加する部品(`ds-console-parts.css`)では14px以上にしています。
- **アイコンだけのボタン(意図的な例外)。** DADS はボタンをアイコンとラベルの組み合わせで作るとしています。
  一方、`ds-console__icon-button`(テーマの切り替え)と、
  `ds-console__avatar`(アカウントのメニュー)はアイコンや頭文字だけです。上部バーの省スペースのための意図的な例外として扱い、
  `aria-label` で名前を付けます。見た目のラベルが必要な利用者がいる場合は、文字付きのボタン(`ds-button` の text)に置き換えてください。
  ほかの操作(見出しの下の文字ボタン、メニューの項目)には、ラベルを付けています。
- **14px の操作ラベル。** 左ナビの項目(既存の `ds-console__navigation`)は14pxです。
  上部バーの操作群(`ds-console__top-actions`)も14pxです。項目数の多いナビを1画面に収めるための例外です。
  新しく追加したメニュー・検索欄は16pxです。指標カードの見出し・タイルの状態・項目名(`dt`)などの補足は14pxです。
- **区切り線は 3:1 に届かない。** `border-divider` は、ライトで 1.61:1、ダークで 1.38:1 です。内容のまとまりを
  区切る線として使い、操作部品の境界や重なる要素の唯一の輪郭には使いません。
- **強制カラーモードへの対応は一部だけです。** `ds-console-parts.css` と `ds-console__status` に規則を入れましたが、
  強制カラーモードでの表示はまだ確認していません。既存の部品全体の確認も、まだ行っていません。
- **MAUI の等幅書体。** `DsFontFamilyMono` の値は論理名 `CascadiaMono` です。アプリでフォントを登録しない場合は、
  標準の書体で表示されます。

## 4. 利用側から統合した部品

2つ以上の製品で同じ形に書かれていた補いを、本リポジトリへ移しました。
見本は [web/console/parts.html](../web/console/parts.html) です。

### `ds-console.css` への追加(既存のクラス名は変えていない)

| 追加・変更 |
| --- |
| 上部バーの操作群を折り返す(`flex-wrap`)、ロゴの図を縮ませない |
| 表の `caption` の配置 |
| 状態の帯 `ds-console__status` と点 `ds-console__dot` に `data-status="error"` を追加 |
| 状態の帯に透明な枠線を追加(強制カラーモードで境界が見える)。寸法は変わらない |
| 表の `code` の書体を `--ds-font-family-mono` に |

### `ds-console-parts.css`(新規。`ds-console.css` の後に読み込む)

| 部品 | クラス |
| --- | --- |
| 全体の検索欄・候補 | `ds-console__search` / `-field` / `-results` |
| アイコンだけのボタン(44px) | `ds-console__icon-button` |
| 狭い画面のメニューボタン(三本線、ロゴの位置) | `ds-console__menu-button` |
| ログイン中の利用者 | `ds-console__account` / `-name` |
| アカウントの丸い印・開閉メニュー | `ds-console__avatar`、`ds-console__menu-anchor` / `__menu` / `__menu-item` |
| 見出しの下の文字ボタンの列 | `ds-console__page-actions` |
| パネルの中身の余白・操作の列 | `ds-console__panel-body`、`ds-console__actions` |
| 2列のフォーム | `ds-console__form`、`-form-grid`、`-form-wide` |
| 項目と値の一覧 | `ds-console__meta`(`data-layout="grid"`) |
| 開閉する作成欄 | `ds-console__disclosure` |
| 取り消せない操作の欄 | `ds-console__danger-zone` |
| 等幅の文字・コードの箱 | `ds-console__mono`、`ds-console__code-block` |
| 文中のリンク風ボタン | `ds-console__link-button` |
| 使用量の帯 | `ds-console__capacity` |
| 指標カード | `ds-console__cards`、`ds-console__metric` |
| 入口のタイル | `ds-console__tiles`、`ds-console__tile` |
| ログイン画面 | `ds-console__auth` / `-panel` / `-footer` |
| 一覧の続き | `ds-console__load-more` |

### 2026年11月29日の追加(利用側からの要望)

README の「利用側が守ること」にそろえたときに、見本になく製品側で作るしかなかった部品と、不具合の報告をまとめて入れました。
既存のクラス・属性の意味は変えていません(見た目が変わる点は下の「次回の `ds:sync` で製品の見た目が変わる点」)。

| 部品・修正 | クラス・属性(ファイル) |
| --- | --- |
| 後から描かれた切り替えボタンにも効く | `ds-theme.js`(document でクリックを受ける。`window.dsTheme`) |
| リンクの色が部品の色に勝つ不具合の修正 | `ds-console.css` の `.ds-console a` |
| チェックボックス・ラジオ・スイッチのラベルを 44px | `ds-checkbox-label`・`ds-radio-label`・`ds-switch-label` |
| URL を持たない階層のパンくず | `.ds-breadcrumb button` |
| 危険の色のボタン(3種類すべて) | `.ds-button[data-tone="danger"]` |
| 危険な操作の欄の見出しを h2 でも | `ds-console__danger-zone :is(h2, h3)` |
| ページ送りの前へ・次へ、ボタンで送る形 | `ds-pagination__link--prev` / `--next`、`button.ds-pagination__link`、`ds-pagination__status` |
| 表のセルの補足を 14px・折り返し | `ds-console__cell-sub` |
| 表の行の状態・数字のセル・セルの中のフォーム | `tr[aria-current="true"]`・`tr[aria-selected="true"]`・`tr[data-muted]`、`ds-table__num`、`ds-table__inline-form` |
| 操作の結果を知らせる欄・通知の本文の間隔 | `ds-notification-region`、`ds-notification__actions` |
| 小さい入口タイル | `ds-console__tiles[data-size="compact"]` |
| 印刷 | `ds-console.css` の `@media print`、`data-print="hide"` |
| グラフの系列の色 | トークン `color.chart.1`〜`8`(`--ds-color-chart-1`〜) |
| 幅の広いログイン・初期設定の画面 | `ds-console__auth[data-width="wide"]` |
| バッジのアイコン・バッジの並び(ラベルの札) | `.ds-badge > svg`、`ds-badge-list` |
| 一覧と詳細・右側のヘルプ欄 | `ds-console__split`(`data-layout="aside"`)、`ds-console__help` |
| 3列のフォーム・期間の行 | `ds-console__form-grid[data-columns="3"]`、`ds-console__range` |
| 読み込み中 | `ds-console__loading`、`ds-console__spinner` |
| 項目の「？」の説明 | `ds-console__infotip`、`ds-console__label-row` |
| 見出し・legend と「？」の行 | `ds-console__heading-row`、`fieldset > legend + .ds-console__infotip` |
| 表の中でも切れずに開く「？」(popover) | `ds-console__infotip-button`、`ds-console__infotip-popover` |
| 印刷のときだけ出す | `data-print="only"`(`ds-console.css`) |
| 絞り込みのボタンの並び | `ds-console__filters > .ds-console__actions` |
| サーバーが描いた通知の入れ物(role なし) | `ds-notification-stack`(`ds-notification.css`) |
| 表のセルの1行目を太字に | `ds-console__cell-main` |
| 表の中のアイコン付きの名前(44px) | `ds-console__entry`、`ds-console__entry-icon` |
| 色の意味を持たない補足の帯 | `ds-console__note` |
| 幅の広いダイアログ | `ds-console__dialog[data-width="wide"]` |
| 絞り込みのラベル 16px・見出しの行の補足と件数 14px | `ds-console__filters .ds-label`、`ds-console__section-head .ds-console__muted`、`ds-console__results` |
| 見出しの下の説明文を 16px に | `ds-console__lead`(15px から 16px) |

入れなかったもの: 検索して選ぶ入力欄(コンボボックス)。WAI-ARIA の combobox パターンは、キーボード操作と
`aria-activedescendant` の管理に JavaScript が要ります。CSS だけを用意すると、アクセシビリティの大部分を製品側で作ることになり、
見た目だけがそろって操作が製品ごとに違う部品になるため、JavaScript の部品として作れるまで入れません。

### スマホ向け部品(`ds-mobile.css`、2026年11月28日追加)

管理コンソールのスマホ向けの部品を、通常のWebサイトでも使えるようにしました。
あわせて、狭い画面で広く使われている構成を取り入れています。見本は [web/console/mobile.html](../web/console/mobile.html) です。

| 部品 | クラス |
| --- | --- |
| 表のカード表示 | `ds-table[data-mobile="cards"]`、`data-cell="title/actions"`、`data-label` |
| 狭い画面で畳む絞り込み | `ds-mobile-toggle`、`ds-mobile-collapse` |
| 画面下に残る操作の列 | `ds-sticky-actions` |
| 狭い画面で隠す補足 | `ds-visually-hidden-narrow`、`ds-hide-narrow` |
| 横にスクロールする分類のチップ | `ds-chips` |
| 上位数件＋もっと見る | `ds-more` |
| ページの先頭へ | `ds-back-to-top` |

スマホでのメニューは、ヘッダーの下へ押し広げて開く作りです。
通常サイト(`ds-site.css`)とコンソール(`ds-console.css`)の、47.99rem・55rem 以下のメニューを次のように調整しました。

- 項目は画面幅いっぱいで、1行に1つ置きます。行の高さは 48px、文字は 16px で、項目の間に区切り線を入れます。
- 現在のページは、色に加えて帯・左の線・太字で示します。
- メニューのボタンは、狭い画面ではロゴの図形の位置(ヘッダーの左端)に置く 44px の三本線にし、開くと × に変えます。
  ボタンの名前は「メニュー」「閉じる」と切り替わり、読み上げで伝わります(画面上は印だけ)。
  HTML ではボタンを `ds-site__brand` より前に置きます。古い順序の HTML でも CSS の `order` で左に出ますが、
  キーボードの移動順と見た目の順をそろえるため、製品側も順序を入れ替えてください。
- 開いたメニュー(サイト・コンソールとも)は、ページと違う背景(`background.secondary`)の面にし、下端を 2px の `border.default` で区切ります。
  項目の区切り線・現在のページ・ホバー・フォーカス中の項目は、ページの背景色(`background.primary`)で示します。
  ダーク表示では区切り線・控えめなホバー色が灰色の面と同じ色になるため、この組み合わせにしています。
  フォーカスの枠は項目の内側に描き、灰色の面に接して見えにくくなる(既知の課題、2.70:1)のを避けています。

広い画面では、左に常に出る縦長のメニューにしました(`data-nav="side"`)。
2026年11月29日からは、Webサイトのメニューはこの形だけです(横一列は廃止し、属性がなくても縦メニューになります)。
縦長のメニューの各項目は、デザインの制限に合わせて次のように決めています。

| 項目 | 本デザインシステム | 理由 |
| --- | --- | --- |
| 広い画面の置き場所 | 左に縦長(13rem、64rem 以上は 16rem・画面の高さ、項目が多いときはメニューの中だけスクロール) | 上部に固定するヘッダーがなく、フォーカス中の項目が隠れにくい |
| 切り替わる幅 | 48rem(768px)未満で三本線 | 縦長のタブレットも左メニュー。横向きのスマホ(高さ 390px など)は左メニューになり、メニューの中だけスクロールする |
| 項目の高さ・文字 | 48px・16px・通常の太さ・日本語・左寄せ | 16px の要件と読みやすさ(行頭をそろえる) |
| 背景と文字の色 | 暗い帯(`sidebar.background`)に `sidebar.text`(約 14:1) | もとから用意していたサイドバー用の色(テスト済み)を使い、薄い文字にはしない |
| ページの色 | `data-accent` で `accent.1`〜`5` を選び、現在のページの塗り・見出しの上に置きスクロールしても留まる帯に使う | 色に加えて文字・太字・`aria-current` でも示す。塗りの上の文字は `accent.on-accent`(4.5:1 以上をテスト済み) |
| 現在のページ | ページの色で塗り・左の線・太字 | 色だけに頼らない |
| スマホの項目 | 左寄せ・左の線 | 拡大して使う人も行頭を見つけやすい |

カテゴリの見出しとアイコン付きの項目を縦に並べる構成は、コンソールの左ナビ
(`ds-console__nav-label`)でそのまま使えます。

### スマホ表示の点検と修正(2026年11月28日)

全17ページを幅 320px・768px・1280px で点検し、次の点を直しました。

- 色見本の表(`web/preview/index.html`)が画面の外へはみ出していた。横スクロールできる領域に入れた。
- 研究成果ページが `ds-text-input.css` を、部品デモが `ds-link.css` を読み込んでおらず、入力欄が 30px になっていた。
- 44px に届かなかった操作を 44px 以上にした。対象は、通常サイト上端の見本の注記帯のリンク、ロゴ、単独で置いたリンク、
  コンソールの上部バー・フッター・左ナビ下部・使い方欄のリンク、スライダー、デモのテーマ切り替えとナビ。
- 画面下に固定した操作の列(当時はタブバーも。2026年11月29日に廃止)が、フォーカスした入力欄を隠さないよう、スクロールの下端を空けた。
  幅 375px の見本で、フォームと一覧の操作を順にフォーカスし、どれも隠れないことを確認した。
- `viewport-fit=cover` のとき、横向きのスマホでノッチの下に内容が入らないよう、左右の安全領域を空けた。

点検後に 44×44px に届かないのは、次のものだけです。

- 文中のリンク(WCAG 2.5.8 の例外)
- リンク部品そのものを見せるデモ
- カード全体を押せる記事一覧のタイトル(押せる範囲はカード全体)

確認方法は、Chrome で幅を変えて寸法を測るものです。幅 375px の最終状態は、スクリーンショットが取得できなかったため、
寸法の計測だけで確認しました。実機(iPhone・Android)、横向き、画面の拡大は未確認です。

### 次回の `ds:sync` で製品の見た目が変わる点

取り込み済みのファイルを更新すると、各製品で次の点が変わります。いずれも 44px・16px の要件に合わせるための変更です。

| ファイル | 変わる点 |
| --- | --- |
| `ds-button.css` | ボタンの最小幅が 44px になる(「＋」など 1 文字のボタンが少し広がる) |
| `ds-link.css` | `data-standalone` / `ds-link-list` を付けたリンクだけ 44px の高さになる(付けなければ変わらない) |
| `ds-breadcrumb.css` | パンくずリストのリンクが 44px の高さになる(行が少し高くなる) |
| `ds-form.css` | スライダーの高さが 44px、エラー一覧のリンクが 44px の高さになる |
| `ds-card.css` | カードの補助リンクが 44px の高さになる |
| `ds-layout.css` | サイト共通フッターのリンクが 44px の高さになり、項目の間隔は 0 になる |
| `ds-site.css` | 狭い画面のメニューが 1 行 48px・16px・区切り線付きになり、ヘッダーの上下の余白が減る。注記帯のリンクとロゴが 44px。メニューのボタンがロゴの図形の位置の三本線(文字なし)になり、ロゴの図形は隠れる。2026年11月29日以降は、属性がなくても左の縦メニューになる(横一列は廃止) |
| `ds-checkbox.css`・`ds-form.css`(2026年11月29日) | チェックボックス・ラジオ・スイッチのラベルが 44px の高さになり、縦に並べた選択肢の間が広がる(`ds-fieldset__options` に選択肢だけを並べたときは 1 行 48px) |
| `ds-pagination.css`(2026年11月29日) | `ds-pagination__link--prev` / `--next` に枠線が付き、左右の余白が広がる |
| `ds-console.css`(2026年11月29日) | 表の `ds-console__cell-sub` が 14px になり、折り返す。リンクで書いた `ds-console__menu-item`・`ds-console__icon-button`・`ds-console__tile`・`a.ds-button` が、リンクの色ではなく部品の色になる。印刷のとき上部バーと左メニューが消える |
| `ds-console.css` | 55rem 以下の左メニューの文字が 16px・区切り線付きになる。上部バー・フッター・左ナビ下部のリンクが 44px。状態の帯にエラー表示が加わる。三本線のボタン(`ds-console__menu-button`)は HTML に足したときだけ現れる |

## 5. 更新の手順

1. 製品で新しい補いを書いたら、ほかの製品にも同じものがないか確認する。2つ以上あれば本リポジトリへ移す。
2. 値は `tokens/` の JSON を変更し、`npm run build` で各プラットフォームの成果物を作り直す。
3. `npm test` で、生成物・スナップショット・コントラスト・WPF/MAUI の参照キーを確認する。
4. 新しい部品は `web/console/parts.html` に追加する。ライト・ダーク、320px・1280px の幅、キーボード操作で確認する。
5. 本書の1章・4章と、[Web での利用方法](usage-web.md)を更新する。
6. 各製品のリポジトリで `ds:sync` を実行し、製品固有のCSSを減らす。
