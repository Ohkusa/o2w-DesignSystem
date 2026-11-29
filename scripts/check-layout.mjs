#!/usr/bin/env node
// ページの骨組み(メニューの形)が、決めた3つ(A: Webサイト / B: 管理コンソール / C: 簡易ヘッダー)だけかを確かめる。
//
//   node scripts/check-layout.mjs [フォルダ ...]   (既定: web)
//
// 製品のリポジトリでは、サブモジュールの場所から実行する:
//   node web/vendor/design-system/scripts/check-layout.mjs src web
//
// 次の場合に、ファイルと行を表示して終了コード 1 で終わる。
// - 廃止した形のメニュー(横一列・下のタブバー・アプリシェル・畳める帯・丸い選択表示・開閉するカテゴリ)を使っている。
// - 1 つのフォルダの中で、A・B・C のうち 2 つ以上の骨組みを使っている(製品の画面は 1 つの骨組みにそろえる)。
// node_modules・.git・dist と、design-system という名前のフォルダ(サブモジュール)は調べない。
import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const EXTENSIONS = new Set([".html", ".htm", ".css", ".js", ".mjs", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".astro", ".cshtml", ".razor", ".php", ".tmpl", ".gohtml"]);
// テスト(使っていないことを確かめる行がある)も調べない。
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "design-system", "test", "tests", "__tests__"]);
const SKIP_FILE = /\.(?:test|spec)\.\w+$/;

/** 廃止した形。[見つける正規表現, 説明, 置き換え先] */
// クラス名の終わり(後ろに英数字・ハイフン・下線が続かない)。ds-site-header-height などを拾わないため。
const END = String.raw`(?![\w-])`;
const name = (source) => new RegExp(source.replaceAll("$", END));

export const REMOVED = [
  [name(String.raw`\bds-shell(?:__[\w-]+)?$|ds-shell\.css`), "アプリシェル(ds-shell)", "A の ds-site か B の ds-console"],
  [/ds-drawer\.js/, "アプリシェルのドロワー(ds-drawer.js)", "A は ds-site.js、B は console.js"],
  [name(String.raw`ds-nav\.js|\bds-site-nav(?:__[\w-]+)?$|\bds-site-header$`), "旧サイトヘッダーの横一列メニュー(ds-site-nav)", "A の site-header(左の縦メニュー)"],
  [name(String.raw`\bds-tabbar(?:__[\w-]+)?$`), "下のタブバー(ds-tabbar)", "B の左メニュー(狭い画面では三本線で開く)"],
  [name(String.raw`\bds-console__topnav$`), "上部バーの横並びナビ(ds-console__topnav)", "B の左メニュー"],
  [name(String.raw`\bds-console__nav-group$`), "開閉するカテゴリ(ds-console__nav-group)", "ds-console__nav-label の見出しで分ける"],
  [name(String.raw`\bds-console__nav-text$|data-nav=(?:["']collapsed["']|\{[^}]*["']collapsed["'])`),"畳める帯(data-nav=\"collapsed\")", "B の左メニュー(畳まない)"],
  [/<nav\b[^>]*data-variant=["']pill["']/, "丸い選択表示(nav data-variant=\"pill\")", "B の左メニューの既定の見た目"],
];

/** 骨組みの印(画面の部品の class に付いているもの)。
 * class="ds-console"・className="ds-console x"・className={`ds-console ${x}`}・className={cx("ds-console", …)} を拾う。 */
const skeleton = (cls) => name(String.raw`class(?:Name)?=[^\n>]*?["'\x60\s]` + cls + "$");
const SKELETONS = [
  ["A", skeleton("ds-site")],
  ["B", skeleton("ds-console")],
  ["C", skeleton("ds-simple-header")],
];

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(join(dir, entry.name));
    } else if (EXTENSIONS.has(extname(entry.name)) && !SKIP_FILE.test(entry.name)) {
      yield join(dir, entry.name);
    }
  }
}

/** フォルダを調べ、{ removed: [{file, line, what, use}], skeletons: {A: [file], B: [...], C: [...]} } を返す。 */
export async function checkLayout(dir, { ignore = [] } = {}) {
  const removed = [];
  const skeletons = { A: [], B: [], C: [] };
  const root = resolve(dir);
  for await (const file of walk(root)) {
    const rel = relative(process.cwd(), file);
    if (ignore.some((path) => resolve(path) === file)) continue;
    const text = await readFile(file, "utf8");
    // 複数行にまたがるタグ(<nav\n  data-variant="pill">)も見つけるよう、ファイル全体で探して行番号に直す。
    const found = [];
    for (const [pattern, what, use] of REMOVED) {
      const lines = new Set();
      for (const match of text.matchAll(new RegExp(pattern.source, "g"))) {
        lines.add(text.slice(0, match.index).split("\n").length);
      }
      for (const line of lines) found.push({ file: rel, line, what, use });
    }
    removed.push(...found.sort((a, b) => a.line - b.line));
    // 骨組みは画面の部品(HTML・テンプレート・コンポーネント)で数え、CSS の定義やコメントは数えない。
    if (extname(file) !== ".css") {
      for (const [kind, pattern] of SKELETONS) {
        if (pattern.test(text)) skeletons[kind].push(rel);
      }
    }
  }
  return { removed, skeletons };
}

async function main(dirs) {
  let failed = false;
  for (const dir of dirs) {
    const self = fileURLToPath(import.meta.url);
    const { removed, skeletons } = await checkLayout(dir, { ignore: [self] });
    for (const item of removed) {
      console.log(`${item.file}:${item.line}  ${item.what} は廃止しました → ${item.use}`);
    }
    const used = Object.entries(skeletons).filter(([, files]) => files.length > 0);
    if (used.length > 1) {
      console.log(`${dir}: 骨組みが ${used.map(([name]) => name).join("・")} と混ざっています。製品の画面は 1 つの骨組みにそろえる:`);
      for (const [name, files] of used) console.log(`  ${name}: ${files.join(", ")}`);
    }
    if (removed.length > 0 || used.length > 1) failed = true;
    else console.log(`${dir}: 問題なし(骨組み ${used.map(([name]) => name).join("") || "なし"})`);
  }
  process.exitCode = failed ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main(process.argv.slice(2).length ? process.argv.slice(2) : ["web"]);
}
