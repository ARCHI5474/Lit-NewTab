import { LitElement, html, css } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/ripple/ripple.js';
import { load, save } from '../store.js';
import { looksLikeUrl, normalizeUrl } from '../url.js';
import { icons } from '../icons.js';
import { glowStyles, baseStyles } from '../shared-styles.js';

const MAX_HISTORY = 50;
const MAX_SUGGESTIONS = 6;
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export class NtSearchBox extends LitElement {
  static properties = {
    _query: { state: true },
    _focused: { state: true },
    _active: { state: true },
    _history: { state: true },
    _listening: { state: true },
  };

  static styles = [
    baseStyles,
    glowStyles,
    css`
      :host {
        display: block;
      }

      /* 高さを確保するアンカー。中身は下方向にオーバーレイで広がる */
      .anchor {
        position: relative;
        height: 56px;
      }

      .wrap {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        z-index: 20;
        border-radius: var(--nt-shape-xl);
        --glow-speed: 5s;
        --glow-blur: 22px;
        --glow-inset: -2px;
        --glow-width: 2px;
      }

      .wrap:hover {
        --glow-o: 0.55;
      }

      .wrap.focused {
        --glow-o: 1;
        --glow-blur-o: 0.4;
        --glow-speed: 4s;
      }

      .wrap.listening {
        --glow-o: 1;
        --glow-blur-o: 0.85;
        --glow-speed: 1.4s;
        --glow-blur: 28px;
      }

      .surface {
        position: relative;
        border-radius: inherit;
        background: var(--md-sys-color-surface-container-high);
        color: var(--md-sys-color-on-surface);
        overflow: hidden;
        transition: background-color var(--nt-dur-medium) var(--nt-ease-standard),
          box-shadow var(--nt-dur-medium) var(--nt-ease-standard);
      }

      .wrap:hover .surface {
        background: var(--md-sys-color-surface-container-highest);
      }

      .wrap.focused .surface {
        background: var(--md-sys-color-surface-container-lowest);
        box-shadow: 0 2px 6px 2px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.18);
      }

      form {
        display: flex;
        align-items: center;
        height: 56px;
        padding: 0 8px 0 18px;
      }

      .lead {
        display: flex;
        color: var(--md-sys-color-on-surface-variant);
        transition: color var(--nt-dur-medium) var(--nt-ease-standard),
          transform var(--nt-dur-long) var(--nt-ease-spring);
      }

      .wrap.focused form .lead {
        color: var(--md-sys-color-primary);
        transform: scale(1.1);
      }

      input {
        flex: 1;
        min-width: 0;
        height: 100%;
        padding: 0 14px;
        border: none;
        outline: none;
        background: transparent;
        color: inherit;
        font: inherit;
        font-size: 16px;
        letter-spacing: 0.01em;
      }

      input::placeholder {
        color: var(--md-sys-color-on-surface-variant);
      }

      .clear {
        animation: pop-in var(--nt-dur-long) var(--nt-ease-spring);
      }

      .mic {
        position: relative;
        --md-icon-button-icon-color: var(--md-sys-color-primary);
        --md-icon-button-hover-icon-color: var(--md-sys-color-primary);
      }

      .mic.listening {
        --md-icon-button-icon-color: var(--g-red);
        --md-icon-button-hover-icon-color: var(--g-red);
      }

      .mic.listening::before,
      .mic.listening::after {
        content: '';
        position: absolute;
        inset: 4px;
        border-radius: 50%;
        background: var(--g-red);
        opacity: 0;
        animation: ping 1.6s var(--nt-ease-decelerate) infinite;
        pointer-events: none;
      }

      .mic.listening::after {
        animation-delay: 0.8s;
      }

      @keyframes ping {
        from {
          opacity: 0.35;
          transform: scale(0.6);
        }
        to {
          opacity: 0;
          transform: scale(1.8);
        }
      }

      @keyframes pop-in {
        from {
          opacity: 0;
          transform: scale(0.3);
        }
      }

      /* ---------- サジェスト ---------- */
      .divider {
        height: 1px;
        margin: 0 20px;
        background: var(--md-sys-color-outline-variant);
        transform-origin: left;
        animation: grow-x var(--nt-dur-long) var(--nt-ease-decelerate);
      }

      ul {
        margin: 0;
        padding: 8px 0 12px;
        list-style: none;
      }

      li {
        position: relative;
        display: flex;
        align-items: center;
        gap: 14px;
        height: 44px;
        padding: 0 8px 0 18px;
        cursor: pointer;
        animation: item-in var(--nt-dur-long) var(--nt-ease-decelerate) backwards calc(var(--i) * 35ms);
      }

      li.active {
        background: color-mix(in srgb, var(--md-sys-color-on-surface) 8%, transparent);
      }

      li .text {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 15px;
      }

      li .text mark {
        background: none;
        color: inherit;
        font-weight: 600;
      }

      li md-icon-button {
        --md-icon-button-icon-size: 18px;
        --md-icon-button-state-layer-height: 32px;
        --md-icon-button-state-layer-width: 32px;
        width: 32px;
        height: 32px;
        opacity: 0;
        transition: opacity var(--nt-dur-short) var(--nt-ease-standard);
      }

      li.active md-icon-button,
      li md-icon-button:focus-visible {
        opacity: 1;
      }

      @keyframes item-in {
        from {
          opacity: 0;
          transform: translateY(-6px);
        }
      }

      @keyframes grow-x {
        from {
          transform: scaleX(0);
        }
      }
    `,
  ];

  constructor() {
    super();
    this._query = '';
    this._focused = false;
    this._active = -1;
    this._history = load('history', []);
    this._listening = false;
  }

  get _suggestions() {
    const q = this._query.trim().toLowerCase();
    return this._history.filter((h) => !q || h.toLowerCase().includes(q)).slice(0, MAX_SUGGESTIONS);
  }

  _go(text) {
    const q = text.trim();
    if (!q) return;
    this._history = [q, ...this._history.filter((h) => h !== q)].slice(0, MAX_HISTORY);
    save('history', this._history);

    const url = looksLikeUrl(q) && normalizeUrl(q);
    window.location.href = url || `https://www.google.com/search?q=${encodeURIComponent(q)}`;
  }

  _removeHistory(item) {
    this._history = this._history.filter((h) => h !== item);
    save('history', this._history);
    this._active = Math.min(this._active, this._suggestions.length - 1);
  }

  _onInput(e) {
    this._query = e.target.value;
    this._active = -1;
  }

  _onKeyDown(e) {
    const list = this._suggestions;
    switch (e.key) {
      case 'ArrowDown':
        if (!list.length) return;
        e.preventDefault();
        this._active = (this._active + 1) % list.length;
        break;
      case 'ArrowUp':
        if (!list.length) return;
        e.preventDefault();
        this._active = this._active <= 0 ? list.length - 1 : this._active - 1;
        break;
      case 'Escape':
        if (this._active >= 0) this._active = -1;
        else e.target.blur();
        break;
      case 'Delete':
        if (e.shiftKey && this._active >= 0) {
          e.preventDefault();
          this._removeHistory(list[this._active]);
        }
        break;
    }
  }

  _onSubmit(e) {
    e.preventDefault();
    const list = this._suggestions;
    this._go(this._active >= 0 ? list[this._active] : this._query);
  }

  _toggleVoice() {
    if (this._listening) {
      this._recognition?.stop();
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = navigator.language || 'ja-JP';
    rec.interimResults = true;
    rec.onresult = (e) => {
      const text = Array.from(e.results, (r) => r[0].transcript).join('');
      this._query = text;
      if (e.results[e.results.length - 1].isFinal) this._go(text);
    };
    rec.onend = rec.onerror = () => (this._listening = false);
    this._recognition = rec;
    this._listening = true;
    rec.start();
  }

  focus() {
    this.renderRoot.querySelector('input')?.focus();
  }

  /** 入力中の文字以外を太字にする（Google のサジェスト風） */
  _highlight(text) {
    const q = this._query.trim();
    const idx = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
    if (idx < 0) return text;
    return html`${text.slice(0, idx)}${text.slice(idx, idx + q.length)}<mark
        >${text.slice(idx + q.length)}</mark
      >`;
  }

  render() {
    const list = this._suggestions;
    const showList = this._focused && list.length > 0;
    const classes = [this._focused && 'focused', this._listening && 'listening'].filter(Boolean).join(' ');

    return html`
      <div class="anchor">
        <div class="wrap ${classes}">
          <span class="glow-blur"></span>
          <div class="surface">
            <form role="search" @submit=${this._onSubmit}>
              <span class="lead">${icons.search(22)}</span>
              <input
                type="text"
                autocomplete="off"
                spellcheck="false"
                placeholder="Google で検索または URL を入力"
                aria-label="Google で検索または URL を入力"
                aria-autocomplete="list"
                aria-expanded=${showList}
                .value=${this._query}
                @input=${this._onInput}
                @keydown=${this._onKeyDown}
                @focus=${() => (this._focused = true)}
                @blur=${() => {
                  this._focused = false;
                  this._active = -1;
                }}
              />
              ${this._query
                ? html`<md-icon-button
                    class="clear"
                    type="button"
                    title="クリア"
                    aria-label="クリア"
                    @mousedown=${(e) => e.preventDefault()}
                    @click=${() => {
                      this._query = '';
                      this._active = -1;
                      this.focus();
                    }}
                  >
                    ${icons.close(22)}
                  </md-icon-button>`
                : ''}
              ${SpeechRecognition
                ? html`<md-icon-button
                    class="mic ${this._listening ? 'listening' : ''}"
                    type="button"
                    title="音声で検索"
                    aria-label="音声で検索"
                    @click=${this._toggleVoice}
                  >
                    ${icons.mic(24)}
                  </md-icon-button>`
                : ''}
            </form>

            ${showList
              ? html`<div class="divider"></div>
                  <ul role="listbox" @mousedown=${(e) => e.preventDefault()}>
                    ${list.map(
                      (item, i) => html`<li
                        role="option"
                        class=${i === this._active ? 'active' : ''}
                        style=${styleMap({ '--i': i })}
                        aria-selected=${i === this._active}
                        @mouseenter=${() => (this._active = i)}
                        @mouseleave=${() => (this._active = -1)}
                        @click=${() => this._go(item)}
                      >
                        <md-ripple></md-ripple>
                        <span class="lead">${icons.history(20)}</span>
                        <span class="text">${this._highlight(item)}</span>
                        <md-icon-button
                          title="履歴から削除"
                          aria-label="履歴から削除"
                          @click=${(e) => {
                            e.stopPropagation();
                            this._removeHistory(item);
                          }}
                        >
                          ${icons.close(18)}
                        </md-icon-button>
                      </li>`
                    )}
                  </ul>`
              : ''}
          </div>
          <span class="glow-ring"></span>
        </div>
      </div>
    `;
  }
}

customElements.define('nt-search-box', NtSearchBox);
