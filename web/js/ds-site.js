/* Local, progressive enhancement for the public-site examples. No network requests. */
(() => {
  // ライト/ダークの切り替えは ds-theme.js(Webサイト・コンソール共通)が行う。
  const site = document.querySelector('.ds-site');
  const toggle = document.querySelector('.ds-site__toggle');
  const nav = document.querySelector('.ds-site__nav');
  if (site && toggle && nav) {
    const setOpen = (open) => {
      nav.dataset.open = String(open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '閉じる' : 'メニュー';
    };
    // 左の縦メニューは 48rem 未満で三本線のメニューになる。
    const compact = '(max-width: 47.99rem)';
    setOpen(false);
    site.dataset.siteReady = 'true';
    toggle.addEventListener('click', () => setOpen(nav.dataset.open !== 'true'));
    nav.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && matchMedia(compact).matches) {
        setOpen(false);
        toggle.focus();
      }
    });
    matchMedia(compact).addEventListener('change', (event) => {
      if (event.matches && nav.contains(document.activeElement)) toggle.focus();
      setOpen(false);
    });
  }

  const header = document.querySelector('.ds-site__header');
  if (header) {
    // Follow wrapping, menu expansion and font/viewport changes without fixing a header height.
    const updateHeaderHeight = () => {
      document.documentElement.style.setProperty('--ds-site-header-height', `${header.getBoundingClientRect().height}px`);
    };
    updateHeaderHeight();
    if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(header);
    else window.addEventListener('resize', updateHeaderHeight);
  }

  const category = document.getElementById('news-category');
  const news = [...document.querySelectorAll('[data-news-category]')];
  if (category) {
    category.closest('[hidden]')?.removeAttribute('hidden');
    category.addEventListener('change', () => {
      news.forEach((item) => { item.hidden = category.value !== 'all' && category.value !== item.dataset.newsCategory; });
      document.getElementById('news-count').textContent = `${news.filter((item) => !item.hidden).length} 件のお知らせ`;
    });
  }

  const pubForm = document.querySelector('form[aria-label="研究成果の検索"]');
  if (pubForm) {
    pubForm.hidden = false;
    const input = pubForm.querySelector('input');
    const sections = [...document.querySelectorAll('section[aria-labelledby^="pub-"]')];
    const items = [...document.querySelectorAll('.ds-definition-list')];
    pubForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const query = input.value.trim().toLocaleLowerCase('ja');
      items.forEach((item) => { item.hidden = !item.textContent.toLocaleLowerCase('ja').includes(query); });
      sections.forEach((section) => { section.hidden = ![...section.querySelectorAll('.ds-definition-list')].some((item) => !item.hidden); });
      const count = items.filter((item) => !item.hidden).length;
      document.getElementById('pub-result').textContent = count ? `${count} 件の研究成果` : '一致する研究成果はありません。キーワードを変えて検索してください。';
    });
  }

  const contact = document.getElementById('contact-form');
  if (contact) {
    const submit = contact.querySelector('button[type="submit"]');
    submit.disabled = false;
    contact.addEventListener('submit', (event) => {
      event.preventDefault();
      const status = document.getElementById('contact-status');
      status.hidden = false;
      status.textContent = '入力内容を確認しました。このフォームはデザイン見本のため送信されません。';
      status.focus();
    });
  }
})();
