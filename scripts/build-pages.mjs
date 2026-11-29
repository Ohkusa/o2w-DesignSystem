// 見本ページ(web/templates/*.html・web/console/*.html)を、共通部品から組み立てて書き出す。
//
// - ページの元: web/_src/{templates,console}/*.html
// - 共通部品:   web/_src/_partials/*.html
//
// ページの元には、共通部品を差し込む行を次の形で書く(1 行に 1 つ)。
//   <!-- @include site-header current="about.html" -->
// 共通部品の中では、次の置き換えが使える。
//   {{名前}}               … @include に書いた同名の値(例: {{title}})
//   {{名前?}}              … 同上。@include に書かなければ空になる(省略できる値)
//   {{css}}                … css="button typography" を <link rel="stylesheet" href="../css/ds-button.css"> の並びにする
//                            (.css で終わる名前は、そのままのパスで読み込む。例: css="... mobile-demo.css")
//   {{current:about.html}} … current と一致すれば ` aria-current="page"`(current-value="true" なら "true")、違えば空
// 共通部品の中にも @include を書ける(部品の中で別の部品を使う)。
//
// 書き出すファイルの改行は、ページの元の改行(LF / CRLF)に合わせる。
// 使い方: node scripts/build-pages.mjs          … 書き出す
//         node scripts/build-pages.mjs --check  … 書き出さず、古いページがあれば一覧を出して終了コード 1

import { readFile, writeFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "web");
const SRC = join(ROOT, "_src");
const PARTIALS = join(SRC, "_partials");
const GROUPS = ["templates", "console"];
const NOTICE = "<!-- このファイルは scripts/build-pages.mjs が web/_src/ から生成します。直接編集せず、web/_src/ を編集して npm run pages を実行してください。 -->";

const INCLUDE_RE = /^([ \t]*)<!-- @include ([a-z0-9-]+)((?:\s+[a-z-]+="[^"]*")*)\s*-->[ \t]*$/;
const ATTR_RE = /([a-z-]+)="([^"]*)"/g;
const CSS_LINE_RE = /^([ \t]*)\{\{css\}\}$/gm;
const PLACEHOLDER_RE = /\{\{([a-z-]+)(\?)?(?::([^}]+))?\}\}/g;
const MAX_DEPTH = 10;

function parseAttrs(text) {
  const attrs = {};
  for (const [, key, value] of text.matchAll(ATTR_RE)) attrs[key] = value;
  return attrs;
}

function cssLink(part) {
  const href = part.endsWith(".css") ? part : `../css/ds-${part}.css`;
  return `<link rel="stylesheet" href="${href}">`;
}

function fill(partial, attrs, name) {
  // {{css}} は複数行になるため、置いた行の字下げを各行にそろえる
  const withCss = partial.replace(CSS_LINE_RE, (whole, indent) =>
    (attrs.css ?? "").split(/\s+/).filter(Boolean).map((part) => indent + cssLink(part)).join("\n"));
  return withCss.replace(PLACEHOLDER_RE, (whole, key, optional, arg) => {
    if (key === "current") {
      if (attrs.current !== arg) return "";
      return ` aria-current="${attrs["current-value"] ?? "page"}"`;
    }
    if (!(key in attrs)) {
      if (optional) return "";
      throw new Error(`${name}: {{${key}}} に入れる値が @include にありません`);
    }
    return attrs[key];
  });
}

function expand(lines, partials, name, depth) {
  if (depth > MAX_DEPTH) throw new Error(`${name}: 共通部品の入れ子が深すぎます(循環していないか確認してください)`);
  const out = [];
  for (const line of lines) {
    const m = INCLUDE_RE.exec(line);
    if (!m) { out.push(line); continue; }
    const [, indent, partialName, attrText] = m;
    const partial = partials[partialName];
    if (partial === undefined) throw new Error(`${name}: 共通部品 ${partialName} がありません`);
    const filled = fill(partial, parseAttrs(attrText), `${name} (${partialName})`);
    const inner = expand(filled.split("\n"), partials, `${name} > ${partialName}`, depth + 1);
    out.push(...inner.map((part) => (part ? indent + part : part)));
  }
  return out;
}

async function loadPartials() {
  const partials = {};
  for (const file of await readdir(PARTIALS)) {
    if (!file.endsWith(".html")) continue;
    const text = await readFile(join(PARTIALS, file), "utf8");
    partials[file.slice(0, -5)] = text.replace(/\r\n/g, "\n").replace(/\n$/, "");
  }
  return partials;
}

/** ページの元 1 つを組み立てる(改行は LF で返す) */
export function renderPage(source, partials, name = "page") {
  const out = expand(source.replace(/\r\n/g, "\n").split("\n"), partials, name, 0);
  // <!DOCTYPE html> の次の行に、生成物であることの注記を入れる
  if (/^<!DOCTYPE html>$/i.test(out[0])) out.splice(1, 0, NOTICE);
  return out.join("\n");
}

/** すべてのページを組み立て、{ 出力パス: 内容 } を返す */
export async function buildPages() {
  const partials = await loadPartials();
  const result = {};
  for (const group of GROUPS) {
    for (const file of (await readdir(join(SRC, group))).sort()) {
      if (!file.endsWith(".html")) continue;
      const source = await readFile(join(SRC, group, file), "utf8");
      const eol = source.includes("\r\n") ? "\r\n" : "\n";
      result[join(ROOT, group, file)] = renderPage(source, partials, `${group}/${file}`).replace(/\n/g, eol);
    }
  }
  return result;
}

async function main() {
  const check = process.argv.includes("--check");
  const pages = await buildPages();
  const stale = [];
  for (const [path, content] of Object.entries(pages)) {
    let current = null;
    try { current = await readFile(path, "utf8"); } catch { /* 新しいページ */ }
    if (current === content) continue;
    stale.push(path);
    if (!check) await writeFile(path, content, "utf8");
  }
  if (check) {
    if (stale.length) {
      console.error("共通部品から作り直す必要があるページ(npm run pages を実行してください):");
      for (const path of stale) console.error(`  ${path}`);
      process.exit(1);
    }
    console.log(`${Object.keys(pages).length} ページはすべて最新です`);
  } else {
    console.log(`${Object.keys(pages).length} ページを確認し、${stale.length} ページを書き出しました`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error.message); process.exit(1); });
}
