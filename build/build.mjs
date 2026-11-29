// Style Dictionary v5 のビルドスクリプト。
//
// light/dark で同一パスの色トークンを別ファイルに定義しているため、
//   1. base(primitive一式 + semantic/typography + semantic/dimension) + semantic/color.light
//   2. base + semantic/color.dark
// という2つの StyleDictionary インスタンスを作り、それぞれ1回ずつビルドする。
//
// .NET MAUI 向けの色リソースだけは、light/dark 両方の解決済みトークンを1ファイルに
// 合成する必要があるため、通常の Style Dictionary の platform/files の仕組みは使わず、
// build.mjs 側で両インスタンスから変換済みトークン(getPlatformTokens)を取得し、
// xaml/ds-maui フォーマットを直接1回呼び出して書き出す。
// (寸法・タイポグラフィはテーマに依存しないため、light ビルドの結果をそのまま1回だけ使う)

import StyleDictionary from "style-dictionary";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import {
  ROOT,
  getSourceConfig,
  CSS_TRANSFORMS,
  CSS_DARK_TRANSFORMS,
  XAML_TRANSFORMS,
  CSS_PREFIX,
  OUTPUT,
  isPrimitiveColorToken,
  isSemanticColorToken,
  isDimensionToken,
  isTypographyGroupToken,
} from "./config.mjs";
import { registerXamlTransforms } from "./transforms/xaml.mjs";
import cssDsDarkFormat from "./formats/css-themed.mjs";
import xamlDsWpfFormat from "./formats/wpf-xaml.mjs";
import xamlDsMauiFormat from "./formats/maui-xaml.mjs";

const toPosix = (p) => p.split("\\").join("/");
const buildPath = `${toPosix(ROOT)}/`;

// --- transform / format の登録(クラスレベル。以降生成する全インスタンスで共有される) -------
registerXamlTransforms(StyleDictionary);
StyleDictionary.registerFormat(cssDsDarkFormat);
StyleDictionary.registerFormat(xamlDsWpfFormat);
StyleDictionary.registerFormat(xamlDsMauiFormat);

/**
 * テーマ("light" | "dark")ごとの StyleDictionary インスタンスを作る。
 * @param {"light" | "dark"} theme
 */
function createInstance(theme) {
  const isDark = theme === "dark";

  const cssFiles = isDark
    ? [
        {
          destination: OUTPUT.web.cssDark,
          format: "css/ds-dark",
          // primitive色は light/dark で値が変わらないため、ここでは semantic色のみを出力する
          filter: isSemanticColorToken,
        },
      ]
    : [
        {
          destination: OUTPUT.web.css,
          format: "css/variables",
          options: { outputReferences: true },
        },
      ];

  const wpfFiles = isDark
    ? [
        {
          destination: OUTPUT.wpf.colorsDark,
          format: "xaml/ds-wpf",
          filter: isSemanticColorToken,
        },
      ]
    : [
        {
          destination: OUTPUT.wpf.colorsPrimitive,
          format: "xaml/ds-wpf",
          filter: isPrimitiveColorToken,
        },
        {
          destination: OUTPUT.wpf.colorsLight,
          format: "xaml/ds-wpf",
          filter: isSemanticColorToken,
        },
        {
          destination: OUTPUT.wpf.dimensions,
          format: "xaml/ds-wpf",
          filter: isDimensionToken,
        },
        {
          destination: OUTPUT.wpf.typography,
          format: "xaml/ds-wpf",
          filter: isTypographyGroupToken,
        },
      ];

  return new StyleDictionary({
    ...getSourceConfig(theme),
    platforms: {
      css: {
        transforms: isDark ? CSS_DARK_TRANSFORMS : CSS_TRANSFORMS,
        prefix: CSS_PREFIX,
        buildPath,
        files: cssFiles,
      },
      wpf: {
        transforms: XAML_TRANSFORMS,
        buildPath,
        files: wpfFiles,
      },
    },
  });
}

/**
 * .NET MAUI 向けリソースを組み立てて書き出す。
 * セマンティック色は light/dark 両ビルドの解決済みトークンを、
 * "Light"/"Dark" サフィックス付きのキーとして1ファイルに同居させる。
 * primitive色・寸法・タイポグラフィはテーマ非依存のため light ビルドの結果を1回だけ使う。
 * @param {StyleDictionary} sdLight
 * @param {StyleDictionary} sdDark
 */
async function buildMauiResources(sdLight, sdDark) {
  const lightDict = await sdLight.getPlatformTokens("wpf");
  const darkDict = await sdDark.getPlatformTokens("wpf");
  const options = sdLight.options;

  const primitiveColorTokens = lightDict.allTokens.filter((t) =>
    isPrimitiveColorToken(t, options)
  );
  const lightSemanticColors = lightDict.allTokens.filter((t) => isSemanticColorToken(t, options));
  const darkSemanticColorMap = new Map(
    darkDict.allTokens
      .filter((t) => isSemanticColorToken(t, options))
      .map((t) => [t.path.join("."), t])
  );

  // light/dark のトークンが隣り合うように交互に並べる(シャロークローンして名前だけ書き換える。
  // getPlatformTokens の結果はインスタンス内でキャッシュされ再利用されるため、
  // 元のトークンオブジェクトを直接書き換えないよう注意する)
  const semanticColorTokens = [];
  for (const lightToken of lightSemanticColors) {
    const darkToken = darkSemanticColorMap.get(lightToken.path.join("."));
    semanticColorTokens.push({ ...lightToken, name: `${lightToken.name}Light` });
    if (darkToken) {
      semanticColorTokens.push({ ...darkToken, name: `${darkToken.name}Dark` });
    }
  }

  const colorTokens = [...primitiveColorTokens, ...semanticColorTokens];
  const dimensionTokens = lightDict.allTokens.filter((t) => isDimensionToken(t, options));
  const typographyTokens = lightDict.allTokens.filter((t) => isTypographyGroupToken(t));

  await writeMauiFile(OUTPUT.maui.colors, colorTokens, options);
  await writeMauiFile(OUTPUT.maui.dimensions, dimensionTokens, options);
  await writeMauiFile(OUTPUT.maui.typography, typographyTokens, options);
}

/**
 * xaml/ds-maui フォーマットを直接1回呼び出し、結果をファイルに書き出す。
 * @param {string} relativeDestination ROOTからの相対パス
 * @param {import('style-dictionary/types').TransformedToken[]} allTokens
 * @param {object} options
 */
async function writeMauiFile(relativeDestination, allTokens, options) {
  const destination = join(ROOT, relativeDestination);
  await mkdir(dirname(destination), { recursive: true });
  const content = await xamlDsMauiFormat.format({
    dictionary: { allTokens },
    options,
    file: { destination: relativeDestination },
  });
  await writeFile(destination, content, "utf8");
  console.log(`✔ ${relativeDestination}`);
}

async function main() {
  const sdLight = createInstance("light");
  const sdDark = createInstance("dark");

  await sdLight.hasInitialized;
  await sdDark.hasInitialized;

  console.log("light テーマをビルド中...");
  await sdLight.buildAllPlatforms();

  console.log("dark テーマをビルド中...");
  await sdDark.buildAllPlatforms();

  console.log(".NET MAUI 向けリソースを合成中...");
  await buildMauiResources(sdLight, sdDark);

  console.log("ビルド完了");
}

main().catch((err) => {
  console.error("build/build.mjs 実行中にエラーが発生しました:");
  console.error(err);
  process.exitCode = 1;
});
