# コンポーネント視覚仕様書(WPF / MAUI 実装者向け)

本書は Web 版コンポーネント(`web/css/ds-button.css` / `ds-text-input.css` / `ds-checkbox.css`)と
同一の見た目を WPF / .NET MAUI で再現するための仕様書です。各状態について、
使用する semantic トークン名と、そのトークンが解決する具体的な値(px / hex)を記載します。

対象コンポーネント: Button(solid-fill / outline / text)、Text Input、Checkbox。
サイズは現時点で `md` のみです。

デザイン言語はデジタル庁デザインシステムに準拠し、WCAG 2.2 AAを設計目標とし、黄色フォーカスリングを採用します。

> **注記**: Web版では主要トークンのコントラスト等を検証しています。ページ全体のWCAG 2.2 AA適合評価は未実施です。MAUI 版
> (`maui/src/DesignSystem.Maui`)はこのリポジトリの開発環境に .NET MAUI ワークロードが
> 導入されていないため `dotnet build` によるビルド未検証であり、加えて `DsCheckBox` の
> キーボード操作(Tab到達・Spaceトグル)に既知の制限があります(詳細は本書 3節末尾の
> 注記および `docs/usage-maui.md` の「既知の制限」を参照)。

## 共通の寸法トークン

| 用途 | semantic トークン | 値 |
| --- | --- | --- |
| コントロール高さ | `dimension.control.height-md` | 48px (3rem) |
| コントロール左右パディング | `dimension.control.padding-x` | 16px (1rem) |
| コントロール角丸 | `dimension.control.radius` | 8px (0.5rem) |
| フォーカスリング太さ | `dimension.focus.ring-width` | 2px |
| フォーカスリングと本体の間隔 | `dimension.focus.ring-offset` | 2px |
| 枠線 細 | `dimension.border-width.1`(primitive) | 1px |
| 枠線 中 | `dimension.border-width.2`(primitive) | 2px |

## 共通の色トークン解決値(ライト / ダーク)

以下は各 semantic カラートークンが実際に解決する値です(ダークテーマは `[data-theme="dark"]` 適用時、
または `prefers-color-scheme: dark` かつ `data-theme` 未指定時)。

| semantic トークン | ライト値 | ダーク値 |
| --- | --- | --- |
| `color.background.primary` | `#ffffff` | `#1a1a1a` |
| `color.background.secondary` | `#f2f2f2` | `#333333` |
| `color.text.body` | `#1a1a1a` | `#e6e6e6` |
| `color.text.secondary` | `#4d4d4d` | `#b3b3b3` |
| `color.text.disabled` | `#999999` | `#666666` |
| `color.text.on-fill` | `#ffffff` | `#1a1a1a` |
| `color.action.primary` | `#0017c1` | `#7096f8` |
| `color.action.primary-hover` | `#00118f` | `#9db7f9` |
| `color.action.primary-active` | `#000071` | `#c5d7fb` |
| `color.action.on-primary` | `#ffffff` | `#1a1a1a` |
| `color.action.subtle-hover` | `#e8f1fe` | `#333333` |
| `color.border.default` | `#666666` | `#7f7f7f` |
| `color.border.focused` | `#0017c1` | `#7096f8` |
| `color.border.disabled` | `#b3b3b3` | `#4d4d4d` |
| `color.status.error` | `#ec0000` | `#ff5454` |
| `color.focus.ring` | `#b78f00` | `#ebb700` |

> `color.action.subtle-hover` は outline / text バリアントの hover / active 背景です。
> 詳細は本書末尾の「追加トークン」を参照してください。

---

## 1. Button

共通(全バリアント): 高さ 48px、左右パディング 16px、角丸 8px、フォント 16px / bold(700)、
アイコンとラベルの間隔 8px、`display: inline-flex; align-items: center; justify-content: center;` 相当のレイアウト。

### 1.1 solid-fill

| 状態 | 背景 | 文字 | 枠線 |
| --- | --- | --- | --- |
| 通常 | `color.action.primary`(L `#0017c1` / D `#7096f8`) | `color.action.on-primary`(L `#ffffff` / D `#1a1a1a`) | なし(透明、幅1px) |
| hover | `color.action.primary-hover`(L `#00118f` / D `#9db7f9`) | `color.action.on-primary` | なし |
| active(押下) | `color.action.primary-active`(L `#000071` / D `#c5d7fb`) | `color.action.on-primary` | なし |
| focus-visible | 通常と同じ + フォーカスリング | 通常と同じ | 通常と同じ |
| disabled | `color.background.secondary`(L `#f2f2f2` / D `#333333`) | `color.text.disabled`(L `#999999` / D `#666666`) | `color.border.disabled` 幅1px(L `#b3b3b3` / D `#4d4d4d`) |

### 1.2 outline

| 状態 | 背景 | 文字 | 枠線(幅1px) |
| --- | --- | --- | --- |
| 通常 | 透明 | `color.action.primary`(L `#0017c1` / D `#7096f8`) | `color.action.primary` と同色 |
| hover | `color.action.subtle-hover`(L `#e8f1fe` / D `#333333`) | `color.action.primary-hover`(L `#00118f` / D `#9db7f9`) | `color.action.primary-hover` と同色 |
| active | `color.action.subtle-hover` | `color.action.primary-active`(L `#000071` / D `#c5d7fb`) | `color.action.primary-active` と同色 |
| focus-visible | 通常と同じ + フォーカスリング | 通常と同じ | 通常と同じ |
| disabled | 透明 | `color.text.disabled` | `color.border.disabled` |

> hover / active で文字色も `primary-hover` / `primary-active` へ切り替える理由:
> ダークテーマの `action.primary`(`#7096f8`)を `subtle-hover`(`#333333`)上に置くと約4.46:1です。
> hover は `primary-hover`(`#9db7f9`、約6.36:1)、active は `primary-active`(`#c5d7fb`、約8.72:1)
> に切り替え、各状態で4.5:1以上を確保します。solid-fillの押下時も濃色ラベルとの比は約12.01:1です。
> これらの組み合わせは `build/tests/contrast.test.mjs` で両テーマを検証します。

### 1.3 text

| 状態 | 背景 | 文字 |
| --- | --- | --- |
| 通常 | 透明 | `color.action.primary` |
| hover | `color.action.subtle-hover` | `color.action.primary-hover` |
| active | `color.action.subtle-hover` | `color.action.primary-active` |
| focus-visible | 通常と同じ + フォーカスリング | 通常と同じ |
| disabled | 透明 | `color.text.disabled` |

### 1.4 フォーカスリング(全バリアント共通)

- 色: `color.focus.ring`(L `#b78f00` / D `#ebb700`)
- 太さ: 2px、本体との間隔(offset): 2px
- 実装: 本体の外側にリング(WPF なら `Border` を1枚追加、または `FocusVisualStyle` で外枠 2px + 2px オフセットの矩形を描画)

> **実装差(MAUI Button)**: `Styles/Button.xaml` は `Focused` 状態で本体の枠線を黄色・2pxに変える
> 近似表現です。外側の2pxオフセットやWebの `:focus-visible` と同じ表示条件は再現していません。
> MAUIの実機確認は未実施です。

---

## 2. Text Input

| 項目 | 値 |
| --- | --- |
| 高さ | 48px |
| 左右パディング | 16px |
| 角丸 | 8px |
| 枠線幅(通常/hover/focus) | 1px |
| 枠線幅(エラー時) | 2px |
| フォントサイズ | 16px |

| 状態 | 背景 | 文字 | 枠線 |
| --- | --- | --- | --- |
| 通常 | `color.background.primary`(L `#ffffff` / D `#1a1a1a`) | `color.text.body`(L `#1a1a1a` / D `#e6e6e6`) | `color.border.default` 幅1px(L `#666666` / D `#7f7f7f`) |
| hover | 通常と同じ | 通常と同じ | `color.border.focused` 幅1px(L `#0017c1` / D `#7096f8`) |
| focus-visible | 通常と同じ | 通常と同じ | `color.border.focused` 幅1px + フォーカスリング(`color.focus.ring` 2px、offset 2px) |
| disabled | `color.background.secondary`(L `#f2f2f2` / D `#333333`) | `color.text.disabled`(L `#999999` / D `#666666`) | `color.border.disabled` 幅1px(L `#b3b3b3` / D `#4d4d4d`) |
| エラー(`aria-invalid="true"`相当) | 通常と同じ | 通常と同じ | `color.status.error` 幅**2px**(L `#ec0000` / D `#ff5454`) |
| エラー + focus | 通常と同じ | 通常と同じ | `color.status.error` 幅2px + フォーカスリング |

### 2.1 ラベル(`.ds-label` 相当)

- フォントサイズ: `typography.label.size` = 14px
- フォントウェイト: `typography.label.weight` = 500 (medium)
- 行間: `typography.label.line-height` = 1.2
- 色: `color.text.body`
- 下マージン: 4px(`dimension.space.1`)

> **既知の逸脱(MAUI)**: MAUI の `Ds.Label`(`maui/src/DesignSystem.Maui/Styles/TextInput.xaml`)は
> `FontAttributes` が `None`/`Bold`/`Italic` の組み合わせしか表現できず、medium(500)を
> 直接指定できないため、既定では regular(400)相当で表示されます。消費側アプリで
> `NotoSansJP-Medium` の `.ttf` を別名(例: `"NotoSansJP-Medium"`)として `ConfigureFonts` に
> 登録し、`Ds.Label` の `FontFamily` をその別名で上書きすれば、視覚的に 500 相当の太さを
> 再現できます。登録手順は `docs/usage-maui.md` の「5. フォント登録手順」および
> 「6. 既知の制限」を参照してください。

### 2.2 補足テキスト(`.ds-helper-text` 相当)

- フォントサイズ: `typography.helper.size` = 12px
- フォントウェイト: `typography.helper.weight` = 400 (regular)
- 行間: `typography.helper.line-height` = 1.5
- 色: `color.text.secondary`(L `#4d4d4d` / D `#b3b3b3`)
- 上マージン: 4px

### 2.3 エラーテキスト(`.ds-error-text` 相当)

- タイポグラフィは補足テキストと同一(12px / 400 / 1.5)
- 色のみ `color.status.error`(L `#ec0000` / D `#ff5454`)

---

## 3. Checkbox

| 項目 | 値 |
| --- | --- |
| ボックスサイズ | 24px × 24px(1.5rem) |
| 角丸 | 4px(0.25rem) |
| 枠線幅 | 2px |
| チェックマーク線幅 | 2px |
| ラベルとの間隔 | 8px(0.5rem) |

| 状態 | ボックス背景 | 枠線 | チェックマーク |
| --- | --- | --- | --- |
| 未選択・通常 | `color.background.primary`(L `#ffffff` / D `#1a1a1a`) | `color.border.default` 幅2px(L `#666666` / D `#7f7f7f`) | なし |
| 未選択・hover | 通常と同じ | `color.action.primary` 幅2px(L `#0017c1` / D `#7096f8`) | なし |
| 選択済み・通常 | `color.action.primary`(L `#0017c1` / D `#7096f8`) | `color.action.primary` と同色 | `color.action.on-primary`(L `#ffffff` / D `#1a1a1a`)、幅2px の「レ」字(45度回転した2辺の border) |
| 選択済み・hover | `color.action.primary-hover`(L `#00118f` / D `#9db7f9`) | 背景と同色 | `color.action.on-primary` |
| 選択済み・active | `color.action.primary-active`(L `#000071` / D `#c5d7fb`) | 背景と同色 | `color.action.on-primary` |
| focus-visible(選択有無問わず) | 各状態の背景を維持 | 各状態の枠線を維持 + フォーカスリング(`color.focus.ring` 2px、offset 2px) | 各状態のまま |
| disabled・未選択 | `color.background.secondary`(L `#f2f2f2` / D `#333333`) | `color.border.disabled` 幅2px(L `#b3b3b3` / D `#4d4d4d`) | なし |
| disabled・選択済み | `color.background.secondary` | `color.border.disabled` 幅2px | `color.text.disabled`(L `#999999` / D `#666666`)、幅2px |

### 3.1 チェックマークの幾何形状

- コンテナ(24×24px)の中央に配置
- 未回転時の矩形サイズ: 幅 12px(0.75rem)× 高さ 6px(0.375rem)
- 左辺と下辺のみ 2px の線を表示し、`-45deg` 回転させることで「レ」字を表現
- 縦位置補正: `translateY(-1px)`相当(0.0625rem)で視覚的重心を中央に合わせる

### 3.2 ラベル配置(`.ds-checkbox-label` 相当)

- `display: inline-flex; align-items: center;` 相当、チェックボックスとラベル文字の間隔 8px
- ラベル文字サイズ: 16px、色: `color.text.body`
- disabled 時はラベル文字色も `color.text.disabled` にする

### 3.3 既知の制限(MAUI キーボード操作)

> `DsCheckBox`(`maui/src/DesignSystem.Maui/Controls/DsCheckBox.xaml(.cs)`)は標準 `CheckBox` の
> テンプレートでは Web 版と同一の見た目を再現できないため `ContentView` 派生の自前描画コントロールと
> して実装しています。`IsTabStop` / `TabIndex` の設定とタップ時の `Focus()` 呼び出しにより
> キーボードフォーカス到達の布石は入れていますが、Tab キーでの実際のフォーカス到達や
> Space キーでのトグル操作は MAUI の `ContentView` の制約上、プラットフォームに依存し
> 完全には保証できません。本リポジトリでは MAUI ワークロード未導入のため実機での
> キーボード操作検証は未実施です。詳細と代替手段は `docs/usage-maui.md` の
> 「6. 既知の制限」を参照してください。

---

## 追加トークン: `color.action.subtle-hover`

outline / text バリアントの hover / active 背景として、
`tokens/semantic/color.light.tokens.json` / `color.dark.tokens.json` の両方に同一パスで定義しています。

| テーマ | 値(参照 primitive) | 解決値 | 説明 |
| --- | --- | --- | --- |
| ライト | `color.primitive.blue.50` | `#e8f1fe` | 淡い青。白背景上で視認できる控えめなホバー背景 |
| ダーク | `color.primitive.solid-gray.800` | `#333333` | `background.secondary` と同値。文字色はhover時に `action.primary-hover`、active時に `action.primary-active` へ切り替える |

WPFでは生成済みの `DsColorActionSubtleHoverBrush` を `DynamicResource` で参照します。
MAUIのButtonでは `DsColorActionSubtleHoverLight` / `DsColorActionSubtleHoverDark` を
`AppThemeBinding` で参照しています。いずれもButton(outline / text)の hover / active 背景に適用済みです。
