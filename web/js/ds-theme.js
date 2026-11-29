/* ds-theme.js — ライト/ダーク表示の切り替え(Webサイト・コンソール共通)。外部への通信はしない。
 *
 * 切り替えボタンに data-ds-theme-toggle を付ける(互換: .ds-site__theme と id="theme-toggle" も対象)。
 *   <button type="button" data-ds-theme-toggle aria-pressed="false" hidden>ダーク表示</button>
 * - 選んだ表示は localStorage に保存する。保存名は <html data-ds-theme-storage="..."> で変えられる
 *   (既定: Webサイト(.ds-site)は ds-site-theme、それ以外は ds-console-theme。従来の保存値をそのまま使う)。
 *   保存名は読み込んだときに決める。React などで body の class を後から付ける画面は data-ds-theme-storage を書く。
 * - 未選択のときは OS の設定に従い、OS の設定が変わればそれに合わせる。
 * - ボタンは JavaScript が動くときだけ表示する(HTML では hidden にしておく)。
 * - 保存できない環境(file:// やプライベートブラウズ)でも、表示中のページでは切り替えられる。
 * - 後から描かれたボタンにも効く。クリックは document で受け、ボタンが DOM に加わると
 *   hidden を外して aria-pressed を合わせる(React の SPA でログインの後に描くボタンなど)。
 *   hidden を外すのはボタンごとに最初の 1 回だけ(製品が後から hidden にしたボタンは隠れたまま)。
 *   クリックを製品側で処理するときは event.preventDefault() を呼ぶと、ここでは切り替えない
 *   (event.stopPropagation() を呼んでも document まで届かないので切り替わらない)。
 * - 何度読み込まれても、2 回目以降は何もしない(window.dsTheme があれば終わる)。
 * - window.dsTheme.sync() でボタンの状態を合わせ直し、window.dsTheme.toggle() で切り替えられる。 */
(() => {
  if (window.dsTheme) return;

  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const storageKey = root.dataset.dsThemeStorage
    || (document.querySelector('.ds-site') ? 'ds-site-theme' : 'ds-console-theme');
  const SELECTOR = '[data-ds-theme-toggle], .ds-site__theme, #theme-toggle';

  let chosen = null;
  try { chosen = localStorage.getItem(storageKey); } catch { /* 保存できない環境 */ }
  if (chosen !== 'light' && chosen !== 'dark') chosen = null;

  let ready = false; // ボタンを表示するのは DOM の準備ができてから(従来と同じ)
  const isDark = () => (chosen ? chosen === 'dark' : media.matches);

  // ボタンの aria-pressed を合わせ、初めて見たボタンだけ hidden を外す(値が同じなら書き換えない)。
  // hidden を外すのはボタンごとに 1 回だけ。製品が後から hidden にしたボタンは、そのままにする。
  const shown = new WeakSet();
  const sync = () => {
    const pressed = String(isDark());
    document.querySelectorAll(SELECTOR).forEach((button) => {
      if (ready && !shown.has(button)) {
        shown.add(button);
        button.hidden = false;
      }
      if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed);
    });
  };
  const apply = () => {
    if (chosen) root.dataset.theme = chosen;
    else root.removeAttribute('data-theme');
    sync();
  };
  const toggle = () => {
    chosen = isDark() ? 'light' : 'dark';
    try { localStorage.setItem(storageKey, chosen); } catch { /* 表示中のページでは切り替わる */ }
    apply();
  };

  window.dsTheme = Object.freeze({ sync, toggle, isDark, storageKey });

  // 保存値は読み込み直後に反映する(ボタンの準備を待たずに配色を決める)
  apply();
  media.addEventListener('change', apply);

  // クリックは document で受ける(後から描かれたボタン・作り直したボタンにも効く)
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const button = event.target.closest(SELECTOR);
    if (!button || button.disabled) return;
    toggle();
  });

  const start = () => {
    ready = true;
    sync();
    // ボタンが加わったら合わせる。属性は見ない(ここで書き換える属性で繰り返さないため)。
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      queueMicrotask(() => { queued = false; sync(); });
    }).observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
