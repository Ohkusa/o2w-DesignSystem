// ページの骨組み(メニューの形)が 3 つ(A: Webサイト / B: 管理コンソール / C: 簡易ヘッダー)だけかを確かめる。
// 失敗したら、見本に廃止した形のメニューが戻っているか、1 つの見本の中で骨組みが混ざっている。
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkLayout } from "../../scripts/check-layout.mjs";

test("web/ の CSS・JS・見本ページに、廃止した形のメニューがない", async () => {
  const { removed } = await checkLayout("web");
  assert.deepEqual(removed.map((item) => `${item.file}:${item.line} ${item.what}`), []);
});

for (const [dir, kind] of [["web/templates", "A"], ["web/console", "B"], ["web/demo", "C"], ["web/preview", "C"]]) {
  test(`${dir} の画面はすべて骨組み ${kind}`, async () => {
    const { skeletons } = await checkLayout(dir);
    for (const [name, files] of Object.entries(skeletons)) {
      if (name !== kind) assert.deepEqual(files, [], `${dir} に骨組み ${name} の画面がある`);
    }
    assert.ok(skeletons[kind].length > 0, `${dir} に骨組み ${kind} の画面がない`);
  });
}

test("web/index.html は骨組み C", async () => {
  const dir = await mkdtemp(join(tmpdir(), "ds-layout-"));
  try {
    const { readFile } = await import("node:fs/promises");
    await writeFile(join(dir, "index.html"), await readFile("web/index.html", "utf8"));
    const { skeletons } = await checkLayout(dir);
    assert.equal(skeletons.C.length, 1);
    assert.equal(skeletons.A.length + skeletons.B.length, 0);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("廃止した形と骨組みの混在を見つけ、似た名前は見逃す", async () => {
  const dir = await mkdtemp(join(tmpdir(), "ds-layout-"));
  try {
    await writeFile(join(dir, "a.tsx"), '<div className="ds-console legacy-app"><nav className="ds-tabbar"></nav></div>\n');
    await writeFile(join(dir, "b.html"), '<body class="ds-site">\n<nav class="ds-console__topnav"></nav>\n');
    await writeFile(join(dir, "c.css"), ".x { top: var(--ds-site-header-height); }\n.ds-console__nav-label { }\n");
    // 複数行のタグ・条件付きの属性・テンプレート文字列の className
    await writeFile(join(dir, "d.tsx"), '<div className={`ds-console ${x}`} data-nav={c ? "collapsed" : undefined}>\n<nav\n  data-variant="pill">\n</nav></div>\n');
    // テストの中の「使っていない」ことを確かめる行は数えない
    await writeFile(join(dir, "e.test.ts"), 'expect(out).not.toContain("ds-tabbar");\n');
    const { removed, skeletons } = await checkLayout(dir);
    assert.deepEqual(removed.map((item) => `${item.file.split(/[\\/]/).pop()}:${item.line}`), ["a.tsx:1", "b.html:2", "d.tsx:1", "d.tsx:2"]);
    assert.equal(skeletons.A.length, 1);
    assert.equal(skeletons.B.length, 2);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
