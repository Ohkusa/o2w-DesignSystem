/**
 * ds-tabs.js
 * -----------------------------------------------------------------------
 * <ds-tabs> カスタム要素。WAI-ARIA タブパターン(自動アクティブ化方式)の
 * キーボード操作・状態同期のみを担当する軽量なプログレッシブエンハンスメント。
 * Shadow DOM は使用しない(デジタル庁デザインシステムの Custom Elements 方針に
 * 合わせ、Light DOM のまま既存の role/aria 属性・CSSセレクタを機能させる)。
 *
 * 前提マークアップ(静的HTML時点で role/aria/href をすべて書いておくこと。
 * JSが無効でもタブは通常のページ内リンクとして機能し、パネルは全て縦に並んで読める):
 *   <ds-tabs class="ds-tabs">
 *     <div role="tablist" aria-label="…">
 *       <a role="tab" id="tab-1" href="#panel-1" aria-controls="panel-1" aria-selected="true">…</a>
 *       <a role="tab" id="tab-2" href="#panel-2" aria-controls="panel-2" aria-selected="false">…</a>
 *     </div>
 *     <div role="tabpanel" id="panel-1" aria-labelledby="tab-1">…</div>
 *     <div role="tabpanel" id="panel-2" aria-labelledby="tab-2">…</div>
 *   </ds-tabs>
 *
 * 挙動:
 * - 初期状態は aria-selected="true" が付いているタブ(なければ先頭)を採用し、
 *   それ以外のパネルにのみ hidden 属性を付与する(hidden はJS側でしか付けない
 *   =JS無効時は常に全パネル表示のまま)。
 * - クリック・矢印キー(←→↑↓)・Home/End でタブを切り替える(自動アクティブ化:
 *   フォーカス移動と同時に対応パネルを表示する WAI-ARIA APG の一般的な実装)。
 * - タブ側は roving tabindex(選択中のみ tabindex="0"、他は "-1")でTab移動を1停止点にする。
 */
(() => {
  class DsTabs extends HTMLElement {
    connectedCallback() {
      const tablist = this.querySelector('[role="tablist"]');
      if (!tablist) return;

      const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
      const panels = tabs.map((tab) => {
        const id = tab.getAttribute('aria-controls');
        return id ? document.getElementById(id) : null;
      });

      if (tabs.length === 0) return;

      this._tabs = tabs;
      this._panels = panels;

      let activeIndex = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
      if (activeIndex === -1) activeIndex = 0;

      this._select(activeIndex);

      tabs.forEach((tab, index) => {
        tab.addEventListener('click', (event) => {
          // href="#panel-id" はJS無効時のページ内リンク用。JS有効時はページ移動させず切り替える
          event.preventDefault();
          this._select(index);
          tab.focus();
        });
        tab.addEventListener('keydown', (event) => this._onKeydown(event, index));
      });
    }

    _select(index) {
      const { _tabs: tabs, _panels: panels } = this;
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.setAttribute('tabindex', selected ? '0' : '-1');
        const panel = panels[i];
        if (panel) panel.toggleAttribute('hidden', !selected);
      });
    }

    _onKeydown(event, index) {
      const count = this._tabs.length;
      let newIndex = null;

      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          newIndex = (index + 1) % count;
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          newIndex = (index - 1 + count) % count;
          break;
        case 'Home':
          newIndex = 0;
          break;
        case 'End':
          newIndex = count - 1;
          break;
        default:
          return; // 他のキーは素通りさせる
      }

      event.preventDefault();
      this._select(newIndex);
      this._tabs[newIndex].focus();
    }
  }

  if (!customElements.get('ds-tabs')) {
    customElements.define('ds-tabs', DsTabs);
  }
})();
