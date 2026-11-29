// 手書きコードが参照するリソースキー(x:Key)が、実際にどこかの辞書で定義されているかを
// 検証するテスト。
//
// 目的: 生成物(Tokens.*.xaml)や手書きスタイル辞書のキー名を変更・削除した際に、
// それを参照している別ファイル(WPF Styles / MAUI Styles・Controls)が未定義キー参照で
// 実行時エラー(WPF の DynamicResource は解決失敗時に例外にはならないが値が得られない)
// になるのを、ビルド前に静的に検出する。
//
// 方式:
//   1. 対象ファイル群から `{StaticResource X}` / `{DynamicResource X}` の X を正規表現で抽出する
//      (XAML)。MAUI の C# 側では DsResourceLookup.ApplyThemeColor / ApplyThemeBrush が
//      base key(例: "DsColorTextBody")を受け取り、内部で "Light"/"Dark" を合成して
//      解決するため、C# の "Ds..." 文字列リテラルは base key として扱い、
//      base+"Light" / base+"Dark" の両方が定義されているかを確認する。
//   2. 定義側は x:Key="..." を同様に正規表現で抽出する。
//   3. 参照キーのうち "Ds" プレフィックスを持つものだけを対象とし、
//      定義集合(生成 Tokens*.xaml + 手書み辞書)のどこかに存在するかを検証する。
//      WPF は Light/Dark 用の辞書が同名キーを値違いで持つ構成のため、
//      いずれか一方に定義があれば可とする。MAUI は Light/Dark サフィックス別キーのため、
//      サフィックスを含めた完全一致で判定する。
//
// 依存追加なし(node:test + fs + 正規表現のみ)。

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ROOT } from "../config.mjs";

const path = (...segments) => join(ROOT, ...segments);

async function readIfExists(filePath) {
  try {
    return await readFile(filePath, "utf8");
  } catch (err) {
    if (err.code === "ENOENT") {
      return null;
    }
    throw err;
  }
}

/** XAML テキストから x:Key="..." の一覧を抽出する。 */
function extractDefinedKeys(xamlText) {
  const keys = new Set();
  const re = /x:Key="([^"]+)"/g;
  let m;
  while ((m = re.exec(xamlText)) !== null) {
    keys.add(m[1]);
  }
  return keys;
}

/**
 * XAML テキストから {StaticResource X} / {DynamicResource X} の X を抽出する。
 * `{StaticResource ResourceKey=X}` 形式も考慮する。
 */
function extractXamlReferences(xamlText) {
  const refs = new Set();
  const re = /\{(?:Static|Dynamic)Resource\s+(?:ResourceKey=)?([A-Za-z0-9_.]+)\}/g;
  let m;
  while ((m = re.exec(xamlText)) !== null) {
    refs.add(m[1]);
  }
  return refs;
}

/**
 * C# テキストから "Ds..." 文字列リテラルを抽出する(base key 候補)。
 * このリポジトリの DsResourceLookup 利用箇所はすべて
 * ApplyThemeColor(element, property, "DsXxx") / ApplyThemeBrush(element, property, "DsXxx")
 * の形で base key を渡す(三項演算子・ローカル変数経由も含め、"Ds" で始まる文字列リテラルは
 * すべて resource base key として扱ってよいことを事前調査済み)。
 */
function extractCsBaseKeys(csText) {
  const keys = new Set();
  const re = /"(Ds[A-Za-z0-9]*)"/g;
  let m;
  while ((m = re.exec(csText)) !== null) {
    keys.add(m[1]);
  }
  return keys;
}

// --- WPF ------------------------------------------------------------------

const WPF_DEFINITION_FILES = [
  "wpf/src/DesignSystem.Wpf/Themes/Tokens.Colors.Primitive.xaml",
  "wpf/src/DesignSystem.Wpf/Themes/Tokens.Colors.Light.xaml",
  "wpf/src/DesignSystem.Wpf/Themes/Tokens.Colors.Dark.xaml",
  "wpf/src/DesignSystem.Wpf/Themes/Tokens.Dimensions.xaml",
  "wpf/src/DesignSystem.Wpf/Themes/Tokens.Typography.xaml",
  "wpf/src/DesignSystem.Wpf/Styles/Button.xaml",
  "wpf/src/DesignSystem.Wpf/Styles/Checkbox.xaml",
  "wpf/src/DesignSystem.Wpf/Styles/TextInput.xaml",
];

const WPF_REFERENCE_FILES = [
  "wpf/src/DesignSystem.Wpf/Styles/Button.xaml",
  "wpf/src/DesignSystem.Wpf/Styles/Checkbox.xaml",
  "wpf/src/DesignSystem.Wpf/Styles/TextInput.xaml",
  "wpf/src/DesignSystem.Wpf/Themes/Light.xaml",
  "wpf/src/DesignSystem.Wpf/Themes/Dark.xaml",
];

// --- MAUI -------------------------------------------------------------------

const MAUI_DEFINITION_FILES = [
  "maui/src/DesignSystem.Maui/Resources/Tokens/Tokens.Colors.xaml",
  "maui/src/DesignSystem.Maui/Resources/Tokens/Tokens.Dimensions.xaml",
  "maui/src/DesignSystem.Maui/Resources/Tokens/Tokens.Typography.xaml",
  "maui/src/DesignSystem.Maui/Styles/Brushes.xaml",
  "maui/src/DesignSystem.Maui/Styles/Typography.xaml",
  "maui/src/DesignSystem.Maui/Styles/Button.xaml",
  "maui/src/DesignSystem.Maui/Styles/TextInput.xaml",
];

const MAUI_XAML_REFERENCE_FILES = [
  "maui/src/DesignSystem.Maui/Styles/Brushes.xaml",
  "maui/src/DesignSystem.Maui/Styles/Typography.xaml",
  "maui/src/DesignSystem.Maui/Styles/Button.xaml",
  "maui/src/DesignSystem.Maui/Styles/TextInput.xaml",
  "maui/src/DesignSystem.Maui/Styles/DesignSystemResources.xaml",
  "maui/src/DesignSystem.Maui/Controls/DsCheckBox.xaml",
  "maui/src/DesignSystem.Maui/Controls/DsTextField.xaml",
];

const MAUI_CS_REFERENCE_FILES = [
  "maui/src/DesignSystem.Maui/Controls/DsCheckBox.xaml.cs",
  "maui/src/DesignSystem.Maui/Controls/DsTextField.xaml.cs",
];

async function collectDefinedKeys(relativeFiles) {
  const keys = new Set();
  for (const rel of relativeFiles) {
    const text = await readIfExists(path(rel));
    assert.ok(text !== null, `定義ファイルが見つかりません: ${rel}`);
    for (const key of extractDefinedKeys(text)) {
      keys.add(key);
    }
  }
  return keys;
}

async function collectXamlReferences(relativeFiles) {
  /** @type {Map<string, string[]>} キー → 参照元ファイル一覧 */
  const refs = new Map();
  for (const rel of relativeFiles) {
    const text = await readIfExists(path(rel));
    assert.ok(text !== null, `参照元ファイルが見つかりません: ${rel}`);
    for (const key of extractXamlReferences(text)) {
      if (!key.startsWith("Ds")) continue;
      if (!refs.has(key)) refs.set(key, []);
      refs.get(key).push(rel);
    }
  }
  return refs;
}

test("WPF: 手書きファイルが参照する Ds* キーはすべて定義済みである", async () => {
  const defined = await collectDefinedKeys(WPF_DEFINITION_FILES);
  const referenced = await collectXamlReferences(WPF_REFERENCE_FILES);

  const missing = [];
  for (const [key, sources] of referenced) {
    if (!defined.has(key)) {
      missing.push(`${key} (参照元: ${sources.join(", ")})`);
    }
  }

  assert.deepEqual(missing, [], `未定義の WPF リソースキーが見つかりました:\n${missing.join("\n")}`);
});

test("MAUI: XAML が参照する Ds* キーはすべて定義済みである", async () => {
  const defined = await collectDefinedKeys(MAUI_DEFINITION_FILES);
  const referenced = await collectXamlReferences(MAUI_XAML_REFERENCE_FILES);

  const missing = [];
  for (const [key, sources] of referenced) {
    if (!defined.has(key)) {
      missing.push(`${key} (参照元: ${sources.join(", ")})`);
    }
  }

  assert.deepEqual(missing, [], `未定義の MAUI リソースキーが見つかりました:\n${missing.join("\n")}`);
});

test("MAUI: C# (DsResourceLookup 経由)が参照する base key はすべて Light/Dark 両方が定義済みである", async () => {
  const defined = await collectDefinedKeys(MAUI_DEFINITION_FILES);

  const missing = [];
  for (const rel of MAUI_CS_REFERENCE_FILES) {
    const text = await readIfExists(path(rel));
    assert.ok(text !== null, `参照元ファイルが見つかりません: ${rel}`);

    for (const baseKey of extractCsBaseKeys(text)) {
      for (const suffix of ["Light", "Dark"]) {
        const fullKey = baseKey + suffix;
        if (!defined.has(fullKey)) {
          missing.push(`${fullKey} (base key "${baseKey}"、参照元: ${rel})`);
        }
      }
    }
  }

  assert.deepEqual(missing, [], `未定義の MAUI base key が見つかりました:\n${missing.join("\n")}`);
});
