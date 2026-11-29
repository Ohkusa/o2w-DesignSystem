// トークン疎通確認用の使い捨てスクリプト。
// Style Dictionary v5 を使い、tokens/**/*.tokens.json を読み込んで
// 参照解決エラーが無いことを確認する。
//
// color.light.tokens.json と color.dark.tokens.json は同一パス(color.background 等)を
// 定義しているため同時に読み込むと衝突するので、
//   1. primitive一式 + semantic(色以外) + color.light
//   2. primitive一式 + semantic(色以外) + color.dark
// の2回に分けてビルドする。
//
// 出力先は OS の一時ディレクトリとし、リポジトリには含めない。

import StyleDictionary from "style-dictionary";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

// fast-glob(Style Dictionary内部で使用)は Windows でもパス区切りに
// スラッシュを要求するため、path.join の結果を明示的に変換する。
const toPosix = (p) => p.split("\\").join("/");

const PRIMITIVE_GLOB = toPosix(join(ROOT, "tokens", "primitive", "*.tokens.json"));
const SEMANTIC_TYPOGRAPHY = toPosix(join(
  ROOT,
  "tokens",
  "semantic",
  "typography.tokens.json"
));
const SEMANTIC_DIMENSION = toPosix(join(
  ROOT,
  "tokens",
  "semantic",
  "dimension.tokens.json"
));

async function buildTheme(themeName, themeSourceFile) {
  const outDir = await mkdtemp(join(tmpdir(), `ds-validate-${themeName}-`));

  const sd = new StyleDictionary(
    {
      log: { verbosity: "verbose" },
      include: [PRIMITIVE_GLOB],
      source: [SEMANTIC_TYPOGRAPHY, SEMANTIC_DIMENSION, themeSourceFile],
      platforms: {
        css: {
          transformGroup: "css",
          buildPath: `${outDir}/`,
          files: [
            {
              destination: `${themeName}.css`,
              format: "css/variables",
            },
          ],
        },
      },
    },
    { verbosity: "verbose" }
  );

  await sd.hasInitialized;
  await sd.buildAllPlatforms();

  const cssPath = join(outDir, `${themeName}.css`);
  const css = await readFile(cssPath, "utf8");

  // DTCG の dimension オブジェクト値・shadow配列値がうまく文字列化できていない場合の兆候を確認
  const suspects = [];
  if (css.includes("[object Object]")) suspects.push("[object Object]");
  if (css.includes("undefined")) suspects.push("undefined");
  if (/:\s*\{/.test(css)) suspects.push("未解決とみられる中括弧の残存");

  console.log(`[${themeName}] ビルド成功: ${cssPath}`);
  if (suspects.length > 0) {
    console.warn(`[${themeName}] 出力CSSに疑わしい兆候: ${suspects.join(", ")}`);
  } else {
    console.log(`[${themeName}] 出力CSSに [object Object] / undefined / 未解決参照は見つかりませんでした`);
  }

  return { outDir, cssPath, suspects };
}

async function main() {
  const lightThemeFile = toPosix(join(ROOT, "tokens", "semantic", "color.light.tokens.json"));
  const darkThemeFile = toPosix(join(ROOT, "tokens", "semantic", "color.dark.tokens.json"));

  const lightResult = await buildTheme("light", lightThemeFile);
  const darkResult = await buildTheme("dark", darkThemeFile);

  const anySuspect = lightResult.suspects.length > 0 || darkResult.suspects.length > 0;
  if (anySuspect) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("validate-tokens.mjs 実行中にエラーが発生しました:");
  console.error(err);
  process.exitCode = 1;
});
