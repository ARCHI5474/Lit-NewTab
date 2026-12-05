import { LitElement, html, css } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/ripple/ripple.js';
import '@material/web/focus/md-focus-ring.js';
import '@material/web/elevation/elevation.js';
import { load, save, DEFAULT_SETTINGS, BACKGROUNDS } from '../store.js';
import { icons } from '../icons.js';
import { glowStyles, baseStyles } from '../shared-styles.js';
import './nt-search-box.js';
import './nt-shortcuts.js';
import './nt-customize-panel.js';

export class NtApp extends LitElement {
  static properties = {
    _settings: { state: true },
    _panelOpen: { state: true },
  };

  static styles = [
    baseStyles,
    glowStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
      }

      /* ---------- アンビエント流光（背景） ---------- */
      .ambient {
        position: fixed;
        inset: 0;
        z-index: -1;
        overflow: hidden;
        pointer-events: none;
        opacity: 0;
        transition: opacity 1.2s var(--nt-ease-standard);
      }

      .ambient.on {
        opacity: var(--nt-ambient-o, 0.75);
      }

      .blob {
        position: absolute;
        bottom: -38vmax;
        width: 62vmax;
        height: 50vmax;
        border-radius: 50%;
        filter: blur(90px);
        opacity: 0.5;
        animation: drift 18s ease-in-out infinite alternate;
        animation-play-state: var(--nt-anim-play);
      }

      .blob:nth-child(1) {
        left: -18vmax;
        background: var(--g-blue);
      }
      .blob:nth-child(2) {
        left: 14vmax;
        background: #9b72cb;
        animation-duration: 22s;
        animation-delay: -6s;
      }
      .blob:nth-child(3) {
        right: 8vmax;
        background: var(--g-red);
        opacity: 0.38;
        animation-duration: 20s;
        animation-delay: -12s;
      }
      .blob:nth-child(4) {
        right: -22vmax;
        background: var(--g-yellow);
        opacity: 0.35;
        animation-duration: 25s;
        animation-delay: -3s;
      }
      .blob:nth-child(5) {
        left: 40vmax;
        background: var(--g-green);
        opacity: 0.3;
        animation-duration: 28s;
        animation-delay: -9s;
      }

      @keyframes drift {
        0% {
          transform: translate(0, 0) scale(1);
        }
        50% {
          transform: translate(8vmax, -6vmax) scale(1.15);
        }
        100% {
          transform: translate(-6vmax, -2vmax) scale(0.92);
        }
      }

      /* ---------- ヘッダー ---------- */
      header {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 4px;
        height: 64px;
        padding: 0 12px;
        animation: fade-in var(--nt-dur-long) var(--nt-ease-decelerate) backwards 600ms;
      }

      .text-link {
        position: relative;
        display: inline-flex;
        align-items: center;
        height: 36px;
        padding: 0 12px;
        border-radius: var(--nt-shape-full);
        color: var(--nt-ntp-text);
        text-shadow: var(--nt-ntp-text-shadow);
        text-decoration: none;
        font-size: 14px;
        font-weight: 500;
        outline: none;
      }

      header md-icon-button {
        --md-icon-button-icon-color: var(--nt-ntp-icon);
        --md-icon-button-hover-icon-color: var(--nt-ntp-icon);
        --md-icon-button-focus-icon-color: var(--nt-ntp-icon);
        --md-icon-button-pressed-icon-color: var(--nt-ntp-icon);
      }

      /* ---------- メイン ---------- */
      main {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: clamp(24px, 13vh, 150px) 16px 120px;
      }

      .logo {
        margin: 0 0 32px;
        font-family: var(--md-ref-typeface-brand);
        font-size: clamp(60px, 12vw, 96px);
        font-weight: 500;
        letter-spacing: -0.035em;
        line-height: 1.1;
        user-select: none;
        cursor: default;
      }

      .l {
        display: inline-block;
        color: var(--c);
        transition: transform var(--nt-dur-long) var(--nt-ease-spring);
        /* 登場（スプリング） + 文字を順に走る流光 */
        animation: letter-in 1000ms var(--nt-ease-spring) backwards calc(var(--i) * 70ms + 80ms),
          letter-glow 7s ease-in-out infinite calc(var(--i) * 110ms + 1.6s);
        animation-play-state: var(--nt-anim-play);
      }

      .l:hover {
        transform: translateY(-10%) scale(1.08);
      }

      @keyframes letter-in {
        from {
          opacity: 0;
          transform: translateY(45%) scale(0.4) rotate(-12deg);
        }
      }

      @keyframes letter-glow {
        0%,
        10%,
        100% {
          filter: none;
        }
        5% {
          filter: brightness(1.3) drop-shadow(0 0 14px var(--c));
        }
      }

      nt-search-box {
        width: 100%;
        max-width: 600px;
        animation: rise-in 800ms var(--nt-ease-spring) backwards 300ms;
      }

      nt-shortcuts {
        margin-top: 40px;
      }

      @keyframes rise-in {
        from {
          opacity: 0;
          transform: translateY(24px) scale(0.96);
        }
      }

      @keyframes fade-in {
        from {
          opacity: 0;
        }
      }

      /* ---------- 拡張 FAB ---------- */
      .fab {
        position: fixed;
        right: 24px;
        bottom: 24px;
        border-radius: var(--nt-shape-lg);
        animation: fab-in 700ms var(--nt-ease-spring) backwards 800ms;
        --glow-inset: -2px;
        --glow-width: 2px;
        --glow-speed: 3s;
        --glow-blur: 12px;
      }

      .fab:hover {
        --glow-o: 1;
        --glow-blur-o: 0.55;
      }

      .fab button {
        position: relative;
        display: flex;
        align-items: center;
        gap: 12px;
        height: 56px;
        padding: 0 20px 0 16px;
        border: none;
        border-radius: inherit;
        background: var(--md-sys-color-primary-container);
        color: var(--md-sys-color-on-primary-container);
        font-size: 14px;
        font-weight: 500;
        letter-spacing: 0.01em;
        cursor: pointer;
        outline: none;
        --md-elevation-level: 3;
        --md-ripple-hover-color: var(--md-sys-color-on-primary-container);
        --md-ripple-pressed-color: var(--md-sys-color-on-primary-container);
        transition: border-radius var(--nt-dur-long) var(--nt-ease-spring);
      }

      .fab button:hover {
        --md-elevation-level: 4;
      }

      .fab button:active {
        border-radius: var(--nt-shape-xl);
      }

      .fab svg {
        transition: transform var(--nt-dur-long) var(--nt-ease-spring);
      }

      .fab:hover svg {
        transform: rotate(-15deg) scale(1.1);
      }

      @keyframes fab-in {
        from {
          opacity: 0;
          transform: scale(0.4);
        }
      }

      @media (max-width: 600px) {
        .fab button {
          width: 56px;
          padding: 0;
          justify-content: center;
        }
        .fab span.label {
          display: none;
        }
      }
    `,
  ];

  constructor() {
    super();
    this._settings = { ...DEFAULT_SETTINGS, ...load('settings', {}) };
    this._panelOpen = false;
    this._mq = matchMedia('(prefers-color-scheme: dark)');
    this._onMqChange = () => this._applySettings();
    this._onKeyDown = (e) => {
      // 「/」で検索ボックスにフォーカス
      const t = e.composedPath()[0];
      const typing = t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.renderRoot.querySelector('nt-search-box')?.focus();
      }
    };
  }

  connectedCallback() {
    super.connectedCallback();
    this._mq.addEventListener('change', this._onMqChange);
    document.addEventListener('keydown', this._onKeyDown);
    this._applySettings();
  }

  disconnectedCallback() {
    this._mq.removeEventListener('change', this._onMqChange);
    document.removeEventListener('keydown', this._onKeyDown);
    super.disconnectedCallback();
  }

  /** テーマ・背景・エフェクトをドキュメント全体に反映する */
  _applySettings() {
    const s = this._settings;
    const root = document.documentElement;
    const dark = s.theme === 'dark' || (s.theme === 'system' && this._mq.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.effects = s.effects ? 'on' : 'off';

    let bg = '';
    if (s.background === 'custom') {
      if (s.customImage) bg = `url(${JSON.stringify(s.customImage)})`;
    } else {
      bg = BACKGROUNDS.find((b) => b.id === s.background)?.value ?? '';
    }
    document.body.style.backgroundImage = bg;
    if (bg) root.dataset.bg = '';
    else delete root.dataset.bg;
  }

  _onSettingsChange(e) {
    const next = { ...this._settings, ...e.detail };
    try {
      save('settings', next);
    } catch {
      alert('画像のサイズが大きすぎるため保存できませんでした。別の画像をお試しください。');
      return;
    }
    this._settings = next;
    this._applySettings();
  }

  _renderLogo() {
    const colors = ['--nt-logo-1', '--nt-logo-2', '--nt-logo-3', '--nt-logo-1', '--nt-logo-4', '--nt-logo-2'];
    return html`<h1 class="logo" aria-label="Google">
      ${[...'Google'].map(
        (c, i) =>
          html`<span class="l" aria-hidden="true" style=${styleMap({ '--i': i, '--c': `var(${colors[i]})` })}
            >${c}</span
          >`
      )}
    </h1>`;
  }

  render() {
    const ambient = BACKGROUNDS.find((b) => b.id === this._settings.background)?.ambient;

    return html`
      <div class="ambient ${ambient ? 'on' : ''}" aria-hidden="true">
        <div class="blob"></div>
        <div class="blob"></div>
        <div class="blob"></div>
        <div class="blob"></div>
        <div class="blob"></div>
      </div>

      <header>
        <a class="text-link" href="https://mail.google.com/">
          <md-focus-ring></md-focus-ring><md-ripple></md-ripple>Gmail
        </a>
        <a class="text-link" href="https://www.google.com/imghp">
          <md-focus-ring></md-focus-ring><md-ripple></md-ripple>画像
        </a>
        <md-icon-button href="https://about.google/products/" title="Google アプリ" aria-label="Google アプリ">
          ${icons.apps(24)}
        </md-icon-button>
      </header>

      <main>
        ${this._renderLogo()}
        <nt-search-box></nt-search-box>
        ${this._settings.showShortcuts ? html`<nt-shortcuts></nt-shortcuts>` : ''}
      </main>

      <div class="fab">
        <span class="glow-blur"></span>
        <button
          title="このページをカスタマイズ"
          aria-label="このページをカスタマイズ"
          @click=${() => (this._panelOpen = true)}
        >
          <md-elevation></md-elevation>
          <md-focus-ring></md-focus-ring>
          <md-ripple></md-ripple>
          ${icons.edit(22)}<span class="label">カスタマイズ</span>
        </button>
        <span class="glow-ring"></span>
      </div>

      <nt-customize-panel
        ?open=${this._panelOpen}
        .settings=${this._settings}
        @settings-change=${this._onSettingsChange}
        @close=${() => (this._panelOpen = false)}
      ></nt-customize-panel>
    `;
  }
}

customElements.define('nt-app', NtApp);
