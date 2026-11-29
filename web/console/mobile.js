// スマホ向け部品の見本(mobile.html)の操作。JavaScript が無くても一覧・フォームは表示・操作できる。
(() => {

  // ライト/ダークの切り替えは ds-theme.js(Webサイト・コンソール共通)が行う。

  // 上部バーの高さの計測と左メニューの開閉は console.js(コンソール共通)が行う。

  // 狭い画面で畳む絞り込み条件
  document.querySelectorAll('.ds-mobile-toggle').forEach((toggle) => {
    const region = document.getElementById(toggle.getAttribute('aria-controls'));
    if (!region) return;
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      region.dataset.open = String(open);
    };
    toggle.hidden = false;
    setOpen(false);
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  });

  // 分類のチップ・検索語・発注点以下で一覧を絞り込む(画面内のサンプルだけ)
  const rows = [...document.querySelectorAll('#items tbody tr')];
  const count = document.getElementById('count');
  const query = document.getElementById('q');
  const low = document.getElementById('low');
  const chips = [...document.querySelectorAll('#chips button')];
  let kind = 'all';
  const apply = () => {
    const text = query.value.trim().toLocaleLowerCase('ja');
    let shown = 0;
    rows.forEach((row) => {
      const visible = (kind === 'all' || row.dataset.kind === kind)
        && (!text || row.textContent.toLocaleLowerCase('ja').includes(text))
        && (!low.checked || row.querySelector('.mobile-low'));
      row.hidden = !visible;
      if (visible) shown += 1;
    });
    count.textContent = `${shown} 件`;
  };
  chips.forEach((chip) => chip.addEventListener('click', () => {
    kind = chip.dataset.kind;
    chips.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
    apply();
  }));
  query.addEventListener('input', apply);
  low.addEventListener('change', apply);
})();
