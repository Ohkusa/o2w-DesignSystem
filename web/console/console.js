/* Local-only console demo. No network requests or persisted operational data. */
(() => {
  'use strict';

  const root = document.documentElement;
  const byId = (id) => document.getElementById(id);
  const rows = byId('service-rows');
  const search = byId('service-search');
  const statusFilter = byId('status-filter');
  const filterForm = byId('filter-form');
  const detail = byId('service-detail');
  const createDialog = byId('create-dialog');
  const createForm = byId('create-form');
  const newName = byId('new-name');
  const navigation = byId('console-navigation');
  const mobile = window.matchMedia('(max-width: 55rem)');
  const statusLabels = { ready: '稼働中', deploying: 'デプロイ中', warning: '要確認' };
  let activeDetailRow = null;

  document.querySelectorAll('.ds-console__js').forEach((element) => { element.hidden = false; });
  document.body.dataset.consoleReady = 'true';
  const menuSummary = navigation.querySelector('summary');
  // On narrow screens the hamburger button next to the title replaces the menu summary row.
  const menuButton = byId('menu-button');
  const menuControl = () => (menuButton && !menuButton.hidden ? menuButton : menuSummary);
  const topbar = document.querySelector('.ds-console__topbar');
  const syncStickyHeights = () => {
    root.style.setProperty('--console-header-height', `${topbar.getBoundingClientRect().height}px`);
    root.style.setProperty('--console-menu-height', `${mobile.matches && menuSummary.getClientRects().length ? menuSummary.getBoundingClientRect().height + 1 : 0}px`);
  };
  // Keep the sidebar and anchor destinations below the actual, possibly wrapped header.
  if ('ResizeObserver' in window) {
    const stickyObserver = new ResizeObserver(syncStickyHeights);
    stickyObserver.observe(topbar);
    stickyObserver.observe(menuSummary);
  }
  window.addEventListener('resize', syncStickyHeights);
  const syncMenuButton = () => { if (menuButton) menuButton.setAttribute('aria-expanded', String(navigation.open)); };
  const syncMenu = () => {
    const focused = document.activeElement;
    if (menuButton) menuButton.hidden = !mobile.matches;
    navigation.open = !mobile.matches;
    if (mobile.matches && navigation.contains(focused) && focused !== menuSummary) menuControl().focus();
    if (!mobile.matches && (focused === menuSummary || focused === menuButton)) navigation.querySelector('a').focus();
    syncMenuButton();
    syncStickyHeights();
  };
  if (menuButton) {
    menuButton.addEventListener('click', () => { navigation.open = !navigation.open; });
    navigation.addEventListener('toggle', syncMenuButton);
    menuButton.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navigation.open) { event.preventDefault(); navigation.open = false; }
    });
  }
  syncMenu();
  mobile.addEventListener('change', syncMenu);
  // Each menu item is its own page; the current page is marked with aria-current="page" in the HTML.
  navigation.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobile.matches && navigation.open) {
      event.preventDefault();
      navigation.open = false;
      menuControl().focus();
    }
  });

  // 管理コンソールにはライト/ダークの切り替えボタンを置かない(OS の設定に従う。docs/usage-web.md)。

  // 上部バーのアカウントのメニュー(details)は、Escape と外側のクリックで閉じる。
  document.querySelectorAll('.ds-console__menu-anchor').forEach((anchor) => {
    anchor.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && anchor.open) {
        anchor.open = false;
        anchor.querySelector('summary').focus();
      }
    });
    document.addEventListener('click', (event) => {
      if (anchor.open && !anchor.contains(event.target)) anchor.open = false;
    });
  });

  // The service list, its dialogs and the sample creation only exist on index.html.
  if (!rows) return;
  const setText = (id, value) => { const element = byId(id); if (element) element.textContent = value; };
  const filterRows = () => {
    const term = search.value.trim().toLowerCase();
    let visible = 0;
    for (const row of rows.children) {
      const matchesSearch = `${row.dataset.name} ${row.dataset.revision}`.toLowerCase().includes(term);
      row.hidden = !(matchesSearch && (statusFilter.value === 'all' || row.dataset.status === statusFilter.value));
      if (!row.hidden) visible += 1;
    }
    byId('result-count').textContent = `${rows.children.length} 件中 ${visible} 件のサービスを表示`;
    byId('empty-results').hidden = visible !== 0;
  };
  filterForm.addEventListener('submit', (event) => event.preventDefault());
  search.addEventListener('input', filterRows);
  statusFilter.addEventListener('change', filterRows);
  filterForm.addEventListener('reset', () => queueMicrotask(filterRows));
  byId('empty-reset').addEventListener('click', () => {
    filterForm.reset();
    search.focus();
  });

  rows.addEventListener('click', (event) => {
    const button = event.target.closest('[data-detail]');
    if (!button) return;
    const row = button.closest('tr');
    activeDetailRow = row;
    const state = row.dataset.status;
    byId('detail-title').textContent = row.dataset.name;
    byId('detail-description').textContent = row.querySelector('.ds-console__cell-sub').textContent;
    byId('detail-state').textContent = statusLabels[state];
    byId('detail-revision').textContent = row.dataset.revision;
    byId('detail-traffic').textContent = [...row.children[3].childNodes]
      .map((node) => node.textContent.trim()).filter(Boolean).join(' / ');
    byId('detail-time').textContent = row.children[4].textContent + ' UTC（サンプル）';
    byId('detail-message').textContent = {
      ready: '正常に稼働しています。最新リビジョンにすべてのトラフィックが割り当てられています。',
      deploying: row.dataset.created ? 'サンプルを追加しました。実環境へのデプロイは行っていません。この状態は自動更新されません。' : '新しいリビジョンの起動を待っています。トラフィックは引き続き旧リビジョンが受け付けています。',
      warning: '外部接続のタイムアウトによる応答遅延を検出した想定です。関連する警告ログを確認してください。'
    }[state];
    byId('detail-logs').hidden = !['web-frontend', 'image-worker', 'notification-api'].includes(row.dataset.name);
    detail.showModal();
  });
  byId('detail-close').addEventListener('click', () => detail.close());
  byId('detail-logs').addEventListener('click', () => {
    detail.close();
    window.location.href = 'logs.html';
  });

  byId('create-service').addEventListener('click', () => {
    createForm.reset();
    clearNameError();
    createDialog.showModal();
    newName.focus();
  });
  byId('create-cancel').addEventListener('click', () => createDialog.close());
  function clearNameError() {
    byId('name-error').hidden = true;
    newName.removeAttribute('aria-invalid');
    newName.setCustomValidity('');
  }
  newName.addEventListener('input', clearNameError);
  newName.addEventListener('invalid', () => {
    const error = newName.validity.valueMissing ? 'サービス名を入力してください。' : '小文字の英字で始め、英数字をハイフンで区切った名前にしてください。';
    byId('name-error').textContent = error;
    byId('name-error').hidden = false;
    newName.setAttribute('aria-invalid', 'true');
  });

  createForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = newName.value;
    if ([...rows.children].some((row) => row.dataset.name === name)) {
      byId('name-error').textContent = 'このサービス名はすでに使われています。別の名前を入力してください。';
      byId('name-error').hidden = false;
      newName.setAttribute('aria-invalid', 'true');
      newName.focus();
      return;
    }
    const row = rows.firstElementChild.cloneNode(true);
    row.hidden = false;
    row.dataset.name = name;
    row.dataset.status = 'deploying';
    row.dataset.revision = `${name}-00001`;
    row.dataset.created = 'true';
    row.querySelector('.ds-console__service-name').textContent = name;
    row.querySelector('.ds-console__cell-sub').textContent = byId('new-description').value.trim() || 'サンプルサービス';
    const badge = row.querySelector('.ds-console__status');
    badge.dataset.status = 'deploying';
    badge.replaceChildren();
    const symbol = document.createElement('span');
    symbol.textContent = '◷';
    symbol.setAttribute('aria-hidden', 'true');
    badge.append(symbol, document.createTextNode('デプロイ中'));
    row.querySelector('code').textContent = row.dataset.revision;
    const trafficLabel = document.createElement('span');
    trafficLabel.className = 'ds-console__cell-sub';
    trafficLabel.textContent = 'サンプル・未接続';
    row.children[3].replaceChildren(document.createTextNode('0%'), trafficLabel);
    row.children[4].textContent = '10:42';
    const button = row.querySelector('[data-detail]');
    button.dataset.detail = name;
    button.setAttribute('aria-label', `${name} の詳細`);
    rows.prepend(row);
    const total = rows.children.length;
    setText('nav-count', total);
    search.value = '';
    statusFilter.value = 'all';
    filterRows();
    createDialog.close();
    byId('action-status').textContent = `${name} をサンプルとして追加しました。実環境への変更はありません。`;
    button.focus();
  });
})();
