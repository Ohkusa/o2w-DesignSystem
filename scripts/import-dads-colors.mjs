// デジタル庁デザインシステムの公開トークン(@digital-go-jp/design-tokens)から
// プリミティブカラーを取得し、W3C DTCG 形式の JSON に変換して書き出すスクリプト。
//
// 取り込み対象は blue / red / yellow / green / purple / light-blue / cyan / lime / orange / magenta / solid-gray と white / black。
// 実データを確認したところ、CSS 変数名の名前空間・階調数には以下のズレがある:
//   - solid-gray のみ変数名が `--color-neutral-solid-gray-*`(他の色相は `--color-primitive-*`)
//   - solid-gray は 420 / 536 という中間階調を持ち、1000 / 1100 / 1200 は存在しない(全12階調)
//   - white / black は `--color-neutral-white` / `--color-neutral-black`
// 出力 JSON 上はいずれも color.primitive 配下に統一して格納する。
//
// Node.js 24 の組み込み fetch を使用する。

import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const SOURCE_URL =
  "https://unpkg.com/@digital-go-jp/design-tokens/dist/tokens.css";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = resolve(
  __dirname,
  "..",
  "tokens",
  "primitive",
  "color.tokens.json"
);

// 13階調を持つ標準色相(--color-primitive-{hue}-{step} 形式)
// purple は訪問済みリンク色、light-blue 以降はセクション識別用アクセント(accent.6〜10)のために取り込む
const STANDARD_HUES = ["blue", "red", "yellow", "green", "purple", "light-blue", "cyan", "lime", "orange", "magenta"];

async function main() {
  const res = await fetch(SOURCE_URL);
  if (!res.ok) {
    throw new Error(
      `トークンCSSの取得に失敗しました: ${res.status} ${res.statusText}`
    );
  }
  const css = await res.text();

  const colorPrimitive = {};

  // blue / red / yellow / green を取り込む
  for (const hue of STANDARD_HUES) {
    const re = new RegExp(
      `--color-primitive-${hue}-(\\d+):\\s*(#[0-9a-fA-F]{6})`,
      "g"
    );
    const steps = {};
    for (const match of css.matchAll(re)) {
      const [, step, hex] = match;
      steps[step] = {
        $type: "color",
        $value: hex.toLowerCase(),
        $description: `dads ${hue}-${step}`,
      };
    }
    const count = Object.keys(steps).length;
    if (count === 0) {
      throw new Error(`色相 ${hue} のトークンが1件も取得できませんでした`);
    }
    colorPrimitive[hue] = steps;
    console.log(`${hue}: ${count}階調を取得`);
  }

  // solid-gray を取り込む(名前空間が --color-neutral-solid-gray-* である点に注意)
  {
    const re = /--color-neutral-solid-gray-(\d+):\s*(#[0-9a-fA-F]{6})/g;
    const steps = {};
    for (const match of css.matchAll(re)) {
      const [, step, hex] = match;
      steps[step] = {
        $type: "color",
        $value: hex.toLowerCase(),
        $description: `dads solid-gray-${step}`,
      };
    }
    const count = Object.keys(steps).length;
    if (count === 0) {
      throw new Error("solid-gray のトークンが1件も取得できませんでした");
    }
    colorPrimitive["solid-gray"] = steps;
    console.log(
      `solid-gray: ${count}階調を取得(階調一覧: ${Object.keys(steps).join(", ")})`
    );
  }

  // white / black を取り込む
  {
    const re = /--color-neutral-(white|black):\s*(#[0-9a-fA-F]{6})/g;
    let count = 0;
    for (const match of css.matchAll(re)) {
      const [, name, hex] = match;
      colorPrimitive[name] = {
        $type: "color",
        $value: hex.toLowerCase(),
        $description: `dads ${name}`,
      };
      count++;
    }
    if (count !== 2) {
      throw new Error(`white/black は2件必要ですが ${count}件しか取得できませんでした`);
    }
    console.log(`white/black: ${count}件を取得`);
  }

  const output = { color: { primitive: colorPrimitive } };

  await writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2) + "\n", "utf8");
  console.log(`書き出し完了: ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error("import-dads-colors.mjs 実行中にエラーが発生しました:");
  console.error(err);
  process.exitCode = 1;
});
