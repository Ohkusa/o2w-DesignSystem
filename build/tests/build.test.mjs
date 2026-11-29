// build/build.mjs の生成物に対するスナップショット/健全性テスト。
//
// 前提: このテストの実行前に `npm run build`(= node build/build.mjs)が実行済みであること。
// package.json の `test` スクリプトは「ビルド → node --test」の順に実行するようにしてあるため、
// `npm test` を実行するだけで green になる(node:test はテストファイルを並列実行するため、
// 各テストファイルの中で個別にビルドし直すと同じファイルへの同時書き込みが発生して不安定になる。
// そのためビルドはこのファイルの中では一切行わない)。

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ROOT, OUTPUT } from "../config.mjs";

const FILES = [
  { label: "web/tokens.css", path: OUTPUT.web.css, kind: "css" },
  { label: "web/tokens.dark.css", path: OUTPUT.web.cssDark, kind: "css" },
  { label: "wpf/Tokens.Colors.Primitive.xaml", path: OUTPUT.wpf.colorsPrimitive, kind: "xaml" },
  { label: "wpf/Tokens.Colors.Light.xaml", path: OUTPUT.wpf.colorsLight, kind: "xaml" },
  { label: "wpf/Tokens.Colors.Dark.xaml", path: OUTPUT.wpf.colorsDark, kind: "xaml" },
  { label: "wpf/Tokens.Dimensions.xaml", path: OUTPUT.wpf.dimensions, kind: "xaml" },
  { label: "wpf/Tokens.Typography.xaml", path: OUTPUT.wpf.typography, kind: "xaml" },
  { label: "maui/Tokens.Colors.xaml", path: OUTPUT.maui.colors, kind: "xaml" },
  { label: "maui/Tokens.Dimensions.xaml", path: OUTPUT.maui.dimensions, kind: "xaml" },
  { label: "maui/Tokens.Typography.xaml", path: OUTPUT.maui.typography, kind: "xaml" },
];

/** コメント(XML / CSSブロックコメント)を取り除く。誤検知防止用。 */
function stripComments(content) {
  return content.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
}

const FORBIDDEN_PATTERNS = [
  { name: "[object Object]", re: /\[object Object\]/ },
  { name: "undefined", re: /\bundefined\b/ },
  { name: "未解決の参照 {xxx.yyy}", re: /\{[a-zA-Z][\w.-]*\}/ },
  { name: "NaN", re: /\bNaN\b/ },
];

/**
 * 簡易的な XML 整形式チェック(開閉タグの対応関係だけを見る、軽量な自前チェック。
 * 依存追加はしない)。コメント・XML宣言は事前に取り除いてからタグを走査する。
 * @param {string} xml
 * @param {string} label
 */
function assertWellFormedXml(xml, label) {
  const stripped = xml.replace(/<!--[\s\S]*?-->/g, "").replace(/<\?xml[\s\S]*?\?>/g, "");

  const tagRe = /<(\/?)([A-Za-z_][\w.:-]*)((?:\s+[^<>]*?)?)(\/?)>/g;
  const stack = [];
  let match;
  let tagCount = 0;

  while ((match = tagRe.exec(stripped)) !== null) {
    const [, closing, tagName, , selfClosing] = match;
    tagCount += 1;
    if (closing) {
      const top = stack.pop();
      assert.equal(
        top,
        tagName,
        `${label}: 閉じタグ </${tagName}> に対応する開始タグが見つかりません(直近の未閉じタグ: <${top}>)`
      );
    } else if (!selfClosing) {
      stack.push(tagName);
    }
  }

  assert.ok(tagCount > 0, `${label}: タグが1つも見つかりませんでした`);
  assert.equal(stack.length, 0, `${label}: 閉じられていないタグが残っています: ${stack.join(", ")}`);
}

test("ビルド成果物ファイルの存在確認", async (t) => {
  for (const file of FILES) {
    await t.test(file.label, async () => {
      const content = await readFile(join(ROOT, file.path), "utf8");
      assert.ok(content.length > 0, `${file.label} が空です`);
    });
  }
});

test("XAML の整形式チェック", async (t) => {
  for (const file of FILES.filter((f) => f.kind === "xaml")) {
    await t.test(file.label, async () => {
      const content = await readFile(join(ROOT, file.path), "utf8");
      assertWellFormedXml(content, file.label);
    });
  }
});

test("生成物に未解決値・不正値が含まれていないことの確認", async (t) => {
  for (const file of FILES) {
    await t.test(file.label, async () => {
      const raw = await readFile(join(ROOT, file.path), "utf8");
      const content = stripComments(raw); // 参照パスを残す仕様上のコメント自体は誤検知対象から除外する
      for (const { name, re } of FORBIDDEN_PATTERNS) {
        assert.equal(
          re.test(content),
          false,
          `${file.label} に「${name}」パターンに一致する内容が含まれています`
        );
      }
    });
  }
});

test("WPF/MAUI の Color 要素が #AARRGGBB 形式であることの確認", async (t) => {
  const colorFiles = FILES.filter((f) => f.kind === "xaml" && /Colors/.test(f.path));
  for (const file of colorFiles) {
    await t.test(file.label, async () => {
      const content = await readFile(join(ROOT, file.path), "utf8");
      const matches = [...content.matchAll(/<Color[^>]*>([^<]+)<\/Color>/g)];
      assert.ok(matches.length > 0, `${file.label} に Color 要素が見つかりませんでした`);
      for (const [, value] of matches) {
        assert.match(
          value.trim(),
          /^#[0-9A-F]{8}$/,
          `${file.label} の Color 要素の値 "${value}" が #AARRGGBB 形式ではありません`
        );
      }
    });
  }
});

test("tokens.css の primitive dimension / font-size 値が rem 化されていることの確認", async () => {
  const content = await readFile(join(ROOT, OUTPUT.web.css), "utf8");
  // エイリアス(セマンティック)側は outputReferences: true により var() 参照になるため、
  // ここでは常にリテラル値であるはずの primitive 系のみを対象にする
  const matches = [
    ...content.matchAll(
      /--ds-(?:dimension-space|dimension-radius|dimension-border-width|font-size)-[\w-]+:\s*([^;]+);/g
    ),
  ];
  assert.ok(matches.length > 0, "primitive dimension/font-size のCSS変数が見つかりませんでした");
  for (const [, value] of matches) {
    assert.match(
      value.trim(),
      /^(0|-?[\d.]+rem)$/,
      `tokens.css の dimension 値 "${value}" が rem 化されていません`
    );
  }
});

test("生成物のスナップショット比較", async (t) => {
  for (const file of FILES) {
    await t.test(file.label, async (st) => {
      const content = await readFile(join(ROOT, file.path), "utf8");
      st.assert.snapshot(content);
    });
  }
});

test("ダークの値は画面だけに当たり、印刷ではライトの値になる", async () => {
  const content = stripComments(await readFile(join(ROOT, OUTPUT.web.cssDark), "utf8"));
  // 最上位の規則は @media screen の2つだけ(セレクタをむき出しで書かない)
  const topLevel = [...content.matchAll(/^([^\s}][^{\n]*)\{/gm)].map((m) => m[1].trim());
  assert.deepEqual(topLevel, ["@media screen", "@media screen and (prefers-color-scheme: dark)"]);
  const consoleCss = stripComments(await readFile(join(ROOT, "web/css/ds-console.css"), "utf8"));
  for (const line of consoleCss.split("\n").filter((l) => /color-scheme:\s*dark/.test(l))) {
    assert.match(line, /^@media screen/, `印刷にもダークが当たる指定: ${line}`);
  }
});
