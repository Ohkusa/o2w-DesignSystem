// デモサイト共通: テーマ切替(ライト/ダーク/自動)と選択の保存。
// デザインシステム本体は JS 不要。これはデモページ専用の補助スクリプト。
(() => {
  const KEY = "ds-demo-theme";
  const root = document.documentElement;

  const apply = (theme) => {
    if (theme === "light" || theme === "dark") {
      root.setAttribute("data-theme", theme);
    } else {
      // 「自動」は data-theme を外して prefers-color-scheme に従わせる
      root.removeAttribute("data-theme");
    }
  };

  apply(localStorage.getItem(KEY));

  document.addEventListener("DOMContentLoaded", () => {
    const select = document.querySelector("[data-demo-theme-select]");
    if (!select) return;
    select.value = localStorage.getItem(KEY) || "auto";
    select.addEventListener("change", () => {
      localStorage.setItem(KEY, select.value);
      apply(select.value);
    });
  });
})();
