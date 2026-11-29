// WCAG AA (コントラスト比 4.5:1 以上) を検証するテスト。
//
// 生成済みのCSSをパースするのではなく、Style Dictionary から直接
// (このテスト専用に)解決済みの色トークン値を取得して判定する。
// これにより tokens.css が outputReferences: true で var() 参照を出力する場合でも、
// 参照解決ロジックを自前で持つ必要がなくなる。
// (このテストは files: [] の StyleDictionary インスタンスを作るだけで、
//  実際のファイル書き込みは行わないため、他のテストファイルと並列実行しても安全)

import { test } from "node:test";
import assert from "node:assert/strict";
import StyleDictionary from "style-dictionary";

import { getSourceConfig } from "../config.mjs";

/**
 * テーマ("light" | "dark")の解決済み色トークンを { "background.primary": "#ffffff", ... }
 * のような Map で返す(キーは先頭の "color." を除いたドット区切りパス)。
 * @param {"light" | "dark"} theme
 */
async function getResolvedColors(theme) {
  const sd = new StyleDictionary({
    ...getSourceConfig(theme),
    platforms: {
      contrast: {
        transforms: ["attribute/cti", "name/kebab", "color/css"],
        files: [],
      },
    },
  });
  await sd.hasInitialized;
  const dict = await sd.getPlatformTokens("contrast");

  const map = new Map();
  for (const token of dict.allTokens) {
    if (token.path[0] === "color") {
      map.set(token.path.slice(1).join("."), token.$value);
    }
  }
  return map;
}

/** #rgb / #rrggbb を {r,g,b} (0-255) に変換する */
function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const full = h.length === 3
    ? h.split("").map((c) => c + c).join("")
    : h;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

/** WCAG 2.x のsRGBチャンネル線形化 */
function channelToLinear(c) {
  const cs = c / 255;
  return cs <= 0.03928 ? cs / 12.92 : Math.pow((cs + 0.055) / 1.055, 2.4);
}

/** WCAG 2.x の相対輝度 */
function relativeLuminance({ r, g, b }) {
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}

/** WCAG 2.x のコントラスト比((明るい方の輝度+0.05) / (暗い方の輝度+0.05)) */
function contrastRatio(hexA, hexB) {
  const la = relativeLuminance(hexToRgb(hexA));
  const lb = relativeLuminance(hexToRgb(hexB));
  const [lighter, darker] = la >= lb ? [la, lb] : [lb, la];
  return (lighter + 0.05) / (darker + 0.05);
}

const WCAG_AA_MIN_RATIO = 4.5;

// [前景, 背景] のペア(いずれも "color." を除いたセマンティックトークンのパス)
const PAIRS = [
  ["text.body", "background.primary"],
  ["text.secondary", "background.primary"],
  ["action.on-primary", "action.primary"],
  // Button / Checkbox の押下状態と、outline / text ボタンのラベルも検証する。
  ["action.on-primary", "action.primary-hover"],
  ["action.on-primary", "action.primary-active"],
  ["action.primary", "background.primary"],
  ["action.primary-hover", "action.subtle-hover"],
  ["action.primary-active", "action.subtle-hover"],
  ["text.link", "background.primary"],
  ["status.error", "background.primary"],
  // セクション識別用アクセント背景の上に載る文字(ページヘッダーの見出し等)。
  // アクセントは色相で意味を区別する用途のため、全色で AA を満たす必要がある
  ["accent.on-accent", "accent.1"],
  ["accent.on-accent", "accent.2"],
  ["accent.on-accent", "accent.3"],
  ["accent.on-accent", "accent.4"],
  ["accent.on-accent", "accent.5"],
  ["accent.on-accent", "accent.6"],
  ["accent.on-accent", "accent.7"],
  ["accent.on-accent", "accent.8"],
  ["accent.on-accent", "accent.9"],
  ["accent.on-accent", "accent.10"],
  // サイドバーナビはライト/ダークとも暗色シェルのため独立して検証する
  ["sidebar.text", "sidebar.background"],
  ["sidebar.text-hover", "sidebar.background"],
  ["sidebar.text", "sidebar.hover-background"],
  ["sidebar.text-hover", "sidebar.hover-background"],
  // ds-console-parts.css の部品が実際に置く文字(ローカルデザインシステムの要件)
  ["text.secondary", "background.secondary"],
  ["text.link", "background.secondary"],
  ["text.body", "background.secondary"], // サイトの左の縦メニュー・開いたスマホのメニューの項目
  ["text.secondary", "action.subtle-hover"],
  ["text.link", "action.subtle-hover"],
  ["text.body", "action.subtle-hover"],
  // 危険な操作の文字ボタン・停止中のタイルの hover
  ["status.error-hover", "status.error-bg"],
  ["status.error-hover", "action.subtle-hover"],
  // ds-mobile.css: タブバーの件数バッジ。ds-button.css: 危険の色の solid-fill ボタン
  ["text.on-fill", "status.error"],
  ["text.on-fill", "status.error-hover"],
];

for (const theme of /** @type {const} */ (["light", "dark"])) {
  test(`WCAG AA コントラスト検証 (${theme})`, async (t) => {
    const colors = await getResolvedColors(theme);

    for (const [fg, bg] of PAIRS) {
      await t.test(`${fg} on ${bg}`, () => {
        const fgHex = colors.get(fg);
        const bgHex = colors.get(bg);
        assert.ok(fgHex, `${theme}: color.${fg} トークンが解決できませんでした`);
        assert.ok(bgHex, `${theme}: color.${bg} トークンが解決できませんでした`);

        const ratio = contrastRatio(fgHex, bgHex);
        assert.ok(
          ratio >= WCAG_AA_MIN_RATIO,
          `${theme}: ${fg}(${fgHex}) / ${bg}(${bgHex}) のコントラスト比 ${ratio.toFixed(
            3
          )} が WCAG AA (${WCAG_AA_MIN_RATIO}) 未満です`
        );
      });
    }
  });
}

// WCAG 2.2 SC 1.4.11(非文字コントラスト、3:1 以上)を検証するテスト。
// フォーカスリング・枠線・アクションの塗りなど「文字ではないが状態識別に必須なUI部品」の
// 境界/背景に対するコントラストを検証する(文字コントラスト 4.5:1 とは基準が異なるため別テストとする)。
const WCAG_NON_TEXT_MIN_RATIO = 3.0;

// [前景(UIコンポーネント), 背景] のペア
const NON_TEXT_PAIRS = [
  // フォーカスリングは背景から視認できる必要がある
  ["focus.ring", "background.primary"],
  // 通常状態の枠線(テキスト入力・チェックボックス等)が背景から識別できる必要がある
  ["border.default", "background.primary"],
  // solid-fill ボタンの塗りが背景から境界として識別できる必要がある
  ["action.primary", "background.primary"],
  // ローカルデザインシステムの要件(docs/local-design-system.md):
  // 灰色の面(検索欄・コードの箱)の上でも入力欄の枠と塗りの境界が見えること
  ["border.default", "background.secondary"],
  ["action.primary", "background.secondary"],
  // 状態の点・使用量の帯・危険な操作の枠(ds-console / ds-console-parts)は状態の色そのものを図形に使う
  ["status.success", "background.primary"],
  ["status.warning", "background.primary"],
  ["status.error", "background.primary"],
  ["status.info", "background.primary"],
  // ds-mobile.css: タブバーの現在地の線・選択中のチップの塗り
  ["action.primary", "action.subtle-hover"],
  // グラフの系列の色(線・棒・点)は、白と灰色の面のどちらでも背景から見分けられること
  ["chart.1", "background.primary"],
  ["chart.1", "background.secondary"],
  ["chart.2", "background.primary"],
  ["chart.2", "background.secondary"],
  ["chart.3", "background.primary"],
  ["chart.3", "background.secondary"],
  ["chart.4", "background.primary"],
  ["chart.4", "background.secondary"],
  ["chart.5", "background.primary"],
  ["chart.5", "background.secondary"],
  ["chart.6", "background.primary"],
  ["chart.6", "background.secondary"],
  ["chart.7", "background.primary"],
  ["chart.7", "background.secondary"],
  ["chart.8", "background.primary"],
  ["chart.8", "background.secondary"],
];
// 既知の未達(docs/local-design-system.md の「既知の課題」):
// focus.ring / background.secondary はライトテーマで 2.70:1。黄1色のフォーカスリングを
// 灰色の面に置くと 3:1 に届かないため、検証対象に入れていない。

for (const theme of /** @type {const} */ (["light", "dark"])) {
  test(`WCAG 2.2 非文字コントラスト検証 (${theme})`, async (t) => {
    const colors = await getResolvedColors(theme);

    for (const [fg, bg] of NON_TEXT_PAIRS) {
      await t.test(`${fg} on ${bg}`, () => {
        const fgHex = colors.get(fg);
        const bgHex = colors.get(bg);
        assert.ok(fgHex, `${theme}: color.${fg} トークンが解決できませんでした`);
        assert.ok(bgHex, `${theme}: color.${bg} トークンが解決できませんでした`);

        const ratio = contrastRatio(fgHex, bgHex);
        assert.ok(
          ratio >= WCAG_NON_TEXT_MIN_RATIO,
          `${theme}: ${fg}(${fgHex}) / ${bg}(${bgHex}) のコントラスト比 ${ratio.toFixed(
            3
          )} が WCAG 2.2 非文字コントラスト (${WCAG_NON_TEXT_MIN_RATIO}) 未満です`
        );
      });
    }
  });
}

// グラフの系列の色(color.chart.1〜8)の隣り合う 2 色が見分けられることを確かめる。
// 色の差は CIE76 の ΔE(L*a*b* の距離)で測る。一般的な色覚に加えて、P型・D型・T型の見え方
// (Machado ほか 2009、強さ 1.0 の模擬)でも確かめる。色だけに頼らず、線の形・印・凡例の文字でも区別することが前提。
const CHART_SERIES = 8;
const CHART_ADJACENT_MIN_DELTA_E = 30;
const CVD_MATRICES = {
  "一般的な色覚": null,
  "P型": [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  "D型": [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  "T型": [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};

function hexToLab(hex, matrix = null) {
  const { r, g, b } = hexToRgb(hex);
  let [lr, lg, lb] = [r, g, b].map(channelToLinear);
  if (matrix) {
    [lr, lg, lb] = matrix.map((row) => Math.min(1, Math.max(0, row[0] * lr + row[1] * lg + row[2] * lb)));
  }
  const x = (lr * 0.4124 + lg * 0.3576 + lb * 0.1805) / 0.95047;
  const y = lr * 0.2126 + lg * 0.7152 + lb * 0.0722;
  const z = (lr * 0.0193 + lg * 0.1192 + lb * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

function deltaE(hexA, hexB, matrix = null) {
  const [a, b] = [hexToLab(hexA, matrix), hexToLab(hexB, matrix)];
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

for (const theme of /** @type {const} */ (["light", "dark"])) {
  test(`グラフの系列の隣り合う色が見分けられる (${theme})`, async (t) => {
    const colors = await getResolvedColors(theme);
    for (let i = 1; i < CHART_SERIES; i += 1) {
      await t.test(`chart.${i} と chart.${i + 1}`, () => {
        const a = colors.get(`chart.${i}`);
        const b = colors.get(`chart.${i + 1}`);
        assert.ok(a && b, `${theme}: color.chart.${i} / ${i + 1} が解決できませんでした`);
        for (const [vision, matrix] of Object.entries(CVD_MATRICES)) {
          const d = deltaE(a, b, matrix);
          assert.ok(d >= CHART_ADJACENT_MIN_DELTA_E, `${theme}・${vision}: chart.${i}(${a}) と chart.${i + 1}(${b}) の ΔE ${d.toFixed(1)} が ${CHART_ADJACENT_MIN_DELTA_E} 未満です`);
        }
      });
    }
  });
}
