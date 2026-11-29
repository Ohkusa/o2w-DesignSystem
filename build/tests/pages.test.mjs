// 見本ページ(web/templates・web/console)が、web/_src の共通部品から作り直した内容と一致するかを確かめる。
// 一致しない場合は、生成物を直接編集したか、web/_src を変えたあと npm run pages を実行していない。
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { relative } from "node:path";
import { buildPages, renderPage } from "../../scripts/build-pages.mjs";

test("見本ページは web/_src の共通部品から生成した内容と一致する", async () => {
  const pages = await buildPages();
  assert.ok(Object.keys(pages).length >= 14, "生成対象のページが見つからない");
  for (const [path, expected] of Object.entries(pages)) {
    const actual = await readFile(path, "utf8");
    assert.equal(actual, expected, `${relative(process.cwd(), path)} が古い。npm run pages を実行する`);
  }
});

test("現在のページの印は current と一致する項目だけに付く", () => {
  const partials = { nav: '<a href="a.html"{{current:a.html}}>A</a><a href="b.html"{{current:b.html}}>B</a>' };
  assert.equal(renderPage('<!-- @include nav current="b.html" -->', partials), '<a href="a.html">A</a><a href="b.html" aria-current="page">B</a>');
  assert.equal(renderPage('<!-- @include nav current="a.html" current-value="true" -->', partials), '<a href="a.html" aria-current="true">A</a><a href="b.html">B</a>');
});

test("共通部品に必要な値がなければ失敗する", () => {
  assert.throws(() => renderPage("<!-- @include head -->", { head: "<title>{{title}}</title>" }), /title/);
  assert.throws(() => renderPage("<!-- @include missing -->", {}), /missing/);
});
